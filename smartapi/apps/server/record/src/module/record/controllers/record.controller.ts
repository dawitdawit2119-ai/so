import { Record } from "@/so/entities/record/record/record.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { SkipDelegationCheck } from "@/so/modules/auth/decorators/skip-delegation-check.decorator";
import { ApiKeyGuard } from "@/so/modules/auth/services/api-key.guard";
import { HasUserRegistrationCompletedGuard } from "@/so/modules/auth/services/has-registration-completed.guard";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	TEntityCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EEventEmitterKey } from "@/so/utils/enums/event-emitter.key";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { ERecordGenerationPoint } from "@/so/utils/types/iam/record.type";
import { getRefererDomain } from "@/so/utils/services/domain";
import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	MethodNotAllowedException,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	Req,
	Res,
	UploadedFile,
	UseGuards,
	UseInterceptors,
} from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { FileInterceptor } from "@nestjs/platform-express";
import {
	ApiBearerAuth,
	ApiBody,
	ApiConsumes,
	ApiHeader,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { Response, Request } from "express";
import { SendToRoDto } from "src/module/workflow/dtos/outgoing-instance.dto";
import { NonSmartRecordAssignmentService } from "src/module/workflow/services/non-smart-record-assignment.service";
import {
	DelegationRecordDto,
	DraftRecordDto,
	UpdateDelegationDateRangeDto,
} from "../dtos/record-draft.dto";
import {
	DraftNonSmartRecordQueryParamsDto,
	RecordPaginationQuery,
	RecordQueryParamsDto,
} from "../dtos/record-query.dto";
import {
	AddNonSmartAndAssignDto,
	BulkRegeneratePdfDto,
	CreateAndDirectDispatchDto,
	CreateAndSendToRoRecordDto,
	CreateAndSubmitRecordDto,
	CreateRecordDto,
	RecordDto,
	LockedRecordDto,
	SecureRecordDto,
	SubmitTeamRecordDto,
	UpdateAndDirectDispatchDto,
	UpdateAndSendToRoRecordDto,
	UpdateAndSubmitRecordDto,
	UpdateNonSmartAndAssignDto,
	UploadNonSmartOfficeRecordDto,
	UploadRRecordStatusDto,
	UploadSelfNonSmartOfficeRecordDto,
	UrgentRecordDto,
} from "../dtos/record.dto";
import { PatchRecordLayoutOverridesDto } from "../dtos/record-layout-overrides.dto";
import { RecordPdfGeneratorService } from "../services/record-pdf-generator.service";
import { RecordService } from "../services/record.service";
import { sleep } from "@/so/utils/services/sleep";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Record" },
	createDto: CreateRecordDto,
	updateDto: CreateRecordDto,
};

@Controller("records")
@ApiTags("Records")
@ApiBearerAuth()
export class RecordController extends TEntityCrudController<Record>(options) {
	constructor(
		protected readonly recordService: RecordService,
		private readonly recordPdfGenerator: RecordPdfGeneratorService,
		private readonly nonSmartRecordAssignmentService: NonSmartRecordAssignmentService,
	) {
		super(recordService);
	}

	@Get("test-sealing/:id")
	@IsPublic()
	async testSealing(@Param() param: IdParamDto, @Req() req: Request) {
		return await this.recordService.testSealing(
			ERecordGenerationPoint.WITH_SEAL,
			param.id,
			getRefererDomain(req),
		);
	}

	@Get()
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
	) {
		throw new MethodNotAllowedException();
	}

	@Get("test-audit")
	@IsPublic()
	async test() {
		await this.recordService.testAudit();
		return {
			message: "Audit test event emitted",
		};
	}

	@Get("test-pdf/:id")
	@IsPublic()
	async testPdfGeneration(
		@Param() param: IdParamDto,
		@Res() res,
		@Req() req: Request,
	) {
		if (process.env.NODE_ENV === "production")
			throw new Error("not_allowed_in_production");

		const buffer = await this.recordService.testPdfGeneration(
			param.id,
			{} as any,
			getRefererDomain(req),
		);
		if (buffer) {
			res.set({
				"Content-Type": "application/pdf",
				"Content-Disposition": "attachment; filename = record.pdf",
				"Content-Length": buffer.length.toString(),
			});
			res.send(buffer);
			return;
		}
		return res.status(404).send("Record not found or PDF generation failed");
	}

	/**
	 * Non-production only. Same exposure as GET test-pdf/:id: any caller can render
	 * PDFs for any existing recordId. Uploaded `hbs` file replaces the main html.hbs layout.
	 */
	@Post("playground-record-pdf")
	@IsPublic()
	@UseInterceptors(
		FileInterceptor("hbs", {
			limits: { fileSize: 1_000_000 },
		}),
	)
	@ApiConsumes("multipart/form-data")
	@ApiBody({
		description: "recordId (text field) and hbs (template file)",
		schema: {
			type: "object",
			required: ["recordId", "hbs"],
			properties: {
				recordId: {
					type: "string",
					format: "uuid",
				},
				hbs: {
					type: "string",
					format: "binary",
					description: "Handlebars .hbs file",
				},
			},
		},
	})
	async playgroundRecordPdf(
		@Body("recordId", new ParseUUIDPipe()) recordId: string,
		@UploadedFile() file: { buffer: Buffer } | undefined,
		@Res() res: Response,
		@Req() req: Request,
	) {
		if (process.env.NODE_ENV === "production") {
			throw new BadRequestException("not_allowed_in_production");
		}

		if (!file?.buffer?.length) {
			throw new BadRequestException("hbs_file_required");
		}

		const hbsTemplate = file.buffer.toString("utf8");
		if (!hbsTemplate.trim()) {
			throw new BadRequestException("hbs_file_empty");
		}

		const pdfBuffer = await this.recordService.playgroundRecordPdf(
			recordId,
			hbsTemplate,
			getRefererDomain(req),
		);

		res.set({
			"Content-Type": "application/pdf",
			"Content-Disposition": 'attachment; filename="playground.pdf"',
			"Content-Length": pdfBuffer.length,
		});

		res.end(pdfBuffer);
	}

	@Get("regenerate-pdf/:id")
	async regeneratePdf(@Param() param: IdParamDto, @Req() req: Request) {
		//@CurrentUser() user: any) {
		return await this.recordService.regeneratePdf(
			param.id,
			{} as any,
			false,
			getRefererDomain(req),
		);
	}

	@Post("delegation-record")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.delegation_created",
	})
	async delegationRecord(
		@Body() body: DelegationRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createDelegationRecord(body, user);
	}

	@Get("delegation-record/:id")
	@SkipDelegationCheck()
	async getDelegationRecord(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.findRecordDetail(idParamDto.id, true);
	}

	@Patch("delegation-record/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.delegation_date_range_updated",
	})
	async updateDelegationRecordDateRange(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateDelegationDateRangeDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateDelegationRecordDateRange(
			idParamDto.id,
			body,
			user,
		);
	}

	@Patch("remove-delegation-letter/:id")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.delegation_letter_removed",
	})
	async removeDelegationLetter(@Param() idParamDto: IdParamDto) {
		return await this.recordService.removeDelegationLetter(idParamDto.id);
	}

	@Post("bulk-regenerate-pdf")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiHeader({
		name: "x-api-key",
		description: "API key for authentication",
		required: true,
	})
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.pdf_bulk_regenerated",
	})
	async bulkRegeneratePdf(
		@Body() body: BulkRegeneratePdfDto,
		@Req() req: Request,
	) {
		for (const id of body.ids) {
			await this.recordService.regeneratePdf(
				id,
				{} as any,
				true,
				getRefererDomain(req),
			);
		}
	}

	@Post("preview-pdf")
	async previewPdf(
		@Body() body: DraftRecordDto,
		@Res() res: Response,
		@CurrentUser() user: TCurrentUser,
		@Req() req: Request,
	) {
		const pdfBuffer = await this.recordService.previewPdf(
			body,
			user,
			getRefererDomain(req),
		);

		res.set({
			"Content-Type": "application/pdf",
			"Content-Disposition": 'inline; filename="draft.pdf"',
			"Content-Length": pdfBuffer.length,
		});

		res.end(pdfBuffer);
	}

	@Post("preview-delegation-pdf")
	async previewDelegationPdf(
		@Body() body: DelegationRecordDto,
		@Res() res: Response,
		@CurrentUser() user: TCurrentUser,
		@Req() req: Request,
	) {
		const pdfBuffer = await this.recordService.previewDelegationPdf(
			body,
			user,
			getRefererDomain(req),
		);

		res.set({
			"Content-Type": "application/pdf",
			"Content-Disposition": 'inline; filename="delegation-draft.pdf"',
			"Content-Length": pdfBuffer.length,
		});

		res.end(pdfBuffer);
	}

	@Get("review-pdf/:id")
	async getMyRecordView(
		@Param() param: IdParamDto,
		@CurrentUser() user: any,
		@Res() res,
		@Req() req: Request,
	) {
		const buffer = await this.recordService.getMyRecordView(
			param.id,
			user,
			getRefererDomain(req),
		);
		if (buffer) {
			res.set({
				"Content-Type": "application/pdf",
				"Content-Disposition": "attachment; filename = record.pdf",
				"Content-Length": buffer.length.toString(),
			});
			res.send(buffer);
			return;
		}
		return res.status(404).send("Record not found or PDF generation failed");
	}

	@Get("verify-record/:id")
	@IsPublic()
	async getRecordMetadataForVerification(@Param() param: IdParamDto) {
		return await this.recordService.getRecordMetadataForVerification(param.id);
	}

	@Get("record-reference")
	async currentRecordSequence(@CurrentUser() user: TCurrentUser) {
		return await this.recordService.currentRecordSequence(user);
	}

	@Post("non-smart-record-pdf")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.non_smart_uploaded",
	})
	async nonSmart(
		@Body() assignDto: UploadNonSmartOfficeRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const resp = await this.recordService.addNonSmartOfficeRecordByRO(
			assignDto,
			user,
		);
		return resp;
	}

	@Patch("non-smart-record-pdf/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.non_smart_updated",
	})
	async nonSmartUpdate(
		@Param() idParamDto: IdParamDto,
		@Body() assignDto: UploadNonSmartOfficeRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateNonSmartOfficeRecordByRO(
			idParamDto.id,
			assignDto,
			user,
		);
	}

	@Post("non-smart-record-pdf-and-assign")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.non_smart_uploaded_and_assigned",
	})
	async addNonSmartAndAssign(
		@Body() body: AddNonSmartAndAssignDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.nonSmartRecordAssignmentService.addNonSmartAndAssign(
			body,
			user,
		);
	}

	@Patch("non-smart-record-pdf-and-assign/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.non_smart_and_assignment_updated",
	})
	async updateNonSmartAndAssign(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateNonSmartAndAssignDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.nonSmartRecordAssignmentService.updateNonSmartAndAssign(
			idParamDto.id,
			body,
			user,
		);
	}

	@Post("self-non-smart-record-pdf")
	@UseGuards(HasUserRegistrationCompletedGuard)
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.self_non_smart_uploaded",
	})
	async uploadSelfNonSmart(
		@Body() assignDto: UploadSelfNonSmartOfficeRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.addSelfNonSmartOfficeRecord(
			assignDto,
			user,
		);
	}

	@Patch("self-non-smart-record-pdf/:id")
	@UseGuards(HasUserRegistrationCompletedGuard)
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.self_non_smart_updated",
	})
	async selfNonSmartUpdate(
		@Param() idParamDto: IdParamDto,
		@Body() assignDto: UploadSelfNonSmartOfficeRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateSelfNonSmartOfficeRecordByRO(
			idParamDto.id,
			assignDto,
			user,
		);
	}

	@Get("self-non-smart-records")
	@ApiPaginationQuery()
	@UseGuards(HasUserRegistrationCompletedGuard)
	async getSelfNonSmartRecords(
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.getMyNonSmartOfficeRecords(query, user);
	}

	@Get("non-smart-records")
	@ApiPaginationQuery()
	async getDraftNonSmartRecords(
		@QueryParams() query: QueryParamsDto<Record>,
		@Query() recordQuery: DraftNonSmartRecordQueryParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.getNonSmartOfficeRecords(
			query,
			recordQuery,
			user,
		);
	}

	@Patch("upload-status")
	@ActivityAudit({ objectType: "Record", eventType: "record.upload_approved" })
	async removeFailed(
		@Body() payload: UploadRRecordStatusDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.approveRecordUpload(payload, user);
	}

	@Patch("start-assignment/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.assignment_started",
	})
	async startAssignment(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.startAssignment(idParamDto.id, user);
	}

	@Get("record-pdf/:id")
	@SkipDelegationCheck()
	async getRecordPdf(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.getRecordPdf(param.id, user);
	}

	@Get("unit-layout-effective/:unitId")
	@ApiOperation({
		summary: "Get unit baseline layout settings for record override UI",
		description:
			"Returns inherited layout settings (letter-layout-config, letter-page-margin) for a unit without record-specific overrides.",
	})
	@ApiParam({
		name: "unitId",
		description: "Organization unit UUID",
		format: "uuid",
	})
	@ApiResponse({ status: 200, description: "Unit baseline layout settings" })
	async getUnitLayoutEffective(@Param("unitId", ParseUUIDPipe) unitId: string) {
		return await this.recordService.getUnitLayoutEffective(unitId);
	}

	@Patch(":id/layout-overrides")
	@ApiOperation({
		summary: "Patch per-record layout overrides",
		description:
			"Merges a partial layout delta into records.layout_overrides. Use null on a key to revert to the unit default. Rejected when the record PDF is finalized.",
	})
	@ApiParam({ name: "id", description: "Record UUID", format: "uuid" })
	@ApiBody({ type: PatchRecordLayoutOverridesDto })
	@ApiResponse({ status: 200, description: "Merged layout overrides" })
	@ApiResponse({ status: 409, description: "Record layout is frozen" })
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.layout_overrides_updated",
	})
	async patchLayoutOverrides(
		@Param() param: IdParamDto,
		@Body() body: PatchRecordLayoutOverridesDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.patchRecordLayoutOverrides(param.id, body);
	}

	@Get(":id/layout-overrides/effective")
	@ApiOperation({
		summary: "Get effective per-record layout settings",
		description:
			"Returns merged unit + record layout settings with inherited/overridden metadata for the record editor.",
	})
	@ApiParam({ name: "id", description: "Record UUID", format: "uuid" })
	@ApiResponse({
		status: 200,
		description: "Effective per-record layout settings",
	})
	async getEffectiveLayoutOverrides(@Param() param: IdParamDto) {
		return await this.recordService.getEffectiveRecordLayoutOverrides(param.id);
	}

	@OnEvent(EEventEmitterKey.GENERATE_RECORD_PDF)
	async generateRecordPdf(data: {
		recordId: string;
		key: ERecordGenerationPoint;
	}) {
		await sleep(3000);
		console.log(
			`EVENT: generateRecordPdf started for recordId: ${data.recordId}, key: ${data.key}`,
		);
		const result = await this.recordService.generateAndUploadRecordPdf(
			data.key,
			data.recordId,
		);
		if (!result.status) {
			console.error(
				`EVENT: generateRecordPdf failed for recordId: ${data.recordId}, key: ${data.key}`,
				result.error,
			);
		} else {
			console.log(
				`EVENT: generateRecordPdf succeeded for recordId: ${data.recordId}, key: ${data.key}`,
			);
		}
	}

	@Patch("submit/:id")
	@ActivityAudit({ objectType: "Record", eventType: "record.submitted" })
	async submitRecord(
		@Param() idParamDto: IdParamDto,
		@Body() payload: SubmitTeamRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.submitRecord({
			recordId: idParamDto.id,
			signatureId: payload?.signatureId,
			stampId: payload?.stampId,
			user,
		});
	}

	@Patch("direct-submit/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.direct_submitted",
	})
	async directSubmitRecord(
		@Param() idParamDto: IdParamDto,
		@Body() payload: SubmitTeamRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.directSubmitRecord({
			recordId: idParamDto.id,
			signatureId: payload?.signatureId,
			user,
		});
	}

	@Patch("make-secured/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_CREATE_SECURE_RECORD]))
	@ActivityAudit({ objectType: "Record", eventType: "record.secured" })
	async makeRecordSecured(
		@Param() param: IdParamDto,
		@Body() body: SecureRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.makeRecordSecured(
			param.id,
			body.isSecured,
			user,
		);
	}

	@Patch("make-urgent/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_CREATE_URGENT_RECORD]))
	@ActivityAudit({ objectType: "Record", eventType: "record.marked_urgent" })
	async makeRecordUrgent(
		@Param() param: IdParamDto,
		@Body() body: UrgentRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.makeRecordUrgent(
			param.id,
			body.isUrgent,
			user,
		);
	}

	@Patch("make-locked/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_LOCK_RECORD]))
	@ActivityAudit({ objectType: "Record", eventType: "record.locked" })
	async makeRecordLocked(
		@Param() param: IdParamDto,
		@Body() body: LockedRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.makeRecordLocked(
			param.id,
			body.isLocked,
			user,
		);
	}

	@Patch("submit-and-send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.submitted_and_sent_to_ro",
	})
	async submitAndSendToRO(
		@Param() idParamDto: IdParamDto,
		@Body() payload: SendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.submitAndSendToRO({
			recordId: idParamDto.id,
			sendToRODto: payload,
			user,
		});
	}

	@Post("create-and-submit")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.created_and_submitted",
	})
	async createAndSubmit(
		@Body() body: CreateAndSubmitRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndSubmit({
			createDto: body.createDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Post("create-submit-and-send-to-ro")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.created_and_sent_to_ro",
	})
	async createAndSendToRO(
		@Body() body: CreateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndSendToRO({
			createDto: body.createDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Post("create-internal-submit-and-send-to-ro")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.created_and_sent_to_ro_internal",
	})
	async createInternalSubmit(
		@Body() body: CreateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndSendToRO({
			createDto: body.createDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Post("create-external-submit-and-send-to-ro")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.created_and_sent_to_ro_external",
	})
	async createExternalSubmit(
		@Body() body: CreateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndSendToRO({
			createDto: body.createDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Post("create-internal-memo-and-send-to-ro")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.internal_memo_created_and_dispatched",
	})
	async createInternalMemo(
		@Body() body: CreateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndSendToRO({
			createDto: body.createDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Patch("update-and-submit/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.updated_and_submitted",
	})
	async updateAndSubmit(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndSubmitRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndSubmit({
			id: idParamDto.id,
			updateDto: body.updateDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Patch("update-submit-and-send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.updated_and_sent_to_ro",
	})
	async updateAndSendToRO(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndSendToRO({
			id: idParamDto.id,
			updateDto: body.updateDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Patch("update-internal-submit-and-send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.updated_and_sent_to_ro_internal",
	})
	async updateInternalSubmit(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndSendToRO({
			id: idParamDto.id,
			updateDto: body.updateDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Patch("update-external-submit-and-send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.updated_and_sent_to_ro_external",
	})
	async updateExternalSubmit(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndSendToRO({
			id: idParamDto.id,
			updateDto: body.updateDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Patch("update-internal-memo-and-send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO]))
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.internal_memo_updated_and_dispatched",
	})
	async updateInternalMemo(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndSendToRoRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndSendToRO({
			id: idParamDto.id,
			updateDto: body.updateDto,
			submitDto: body.submitDto,
			user,
		});
	}

	@Post("create-and-submit-direct-record")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.created_and_direct_dispatched",
	})
	async createAndDirectDispatch(
		@Body() body: CreateAndDirectDispatchDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.createAndDirectDispatch({
			createDto: body.createDto,
			signatureId: body.signatureId,
			user,
		});
	}

	@Patch("update-and-submit-direct-record/:id")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.updated_and_direct_dispatched",
	})
	async updateAndDirectDispatch(
		@Param() idParamDto: IdParamDto,
		@Body() body: UpdateAndDirectDispatchDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.updateAndDirectDispatch({
			id: idParamDto.id,
			updateDto: body.updateDto,
			signatureId: body.signatureId,
			user,
		});
	}

	@Get("mine")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	async getMyRecords(
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.recordService.myRecords(query, user, recordQuery);
	}

	@Get("my-parent")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CAN_VIEW_PARENT_POSITION_RECORD]))
	async getMyParentRecords(
		@QueryParams() query: QueryParamsDto<Record>,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.recordService.myParentRecords(query, user, recordQuery);
	}

	@Get("search")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEARCH_RECORDS]))
	async searchRecords(
		@QueryParams() query: QueryParamsDto<Record>,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.recordService.findRecords(query, recordQuery);
	}

	@Patch("has-seen/:id/:isForYourReference")
	@UseGuards(PermissionGuard(options.findPermission))
	@ActivityAudit({ objectType: "Record", eventType: "record.seen_marked" })
	async setHasSeen(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@Param("isForYourReference") isForYourReference: boolean,
	) {
		return await this.recordService.setHasSeen(
			idParamDto.id,
			isForYourReference,
			user,
		);
	}

	@Get("migrated/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEARCH_RECORDS]))
	async getMigratedRecords(
		@Param() paramDto: IdParamDto,
		@QueryParams() query: QueryParamsDto<Record>,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.recordService.findMigratedRecords(
			paramDto.id,
			query,
			recordQuery,
		);
	}

	@Get("/:id")
	@IsPublic()
	// @UseGuards(PermissionGuard(options.findPermission))
	async findOne(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordService.findRecordDetail(idParamDto.id);
	}
}
