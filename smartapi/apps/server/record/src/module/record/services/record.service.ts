import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { RecordCC } from "@/so/entities/record/record/record-cc.entity";
import { RecordNonSmartReceiver } from "@/so/entities/record/record/record-non-smart-receiver.entity";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordTag } from "@/so/entities/record/record/record-tag.entity";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";
import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { canUserActAsRecordInitiator } from "@/so/helpers/can-user-act-as-record-initiator.helper";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	EBase64Type,
	EMinioBucket,
	MinioFileOptions,
	MinioFileUploadResponse,
} from "@/so/modules/minio/minio.type";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { EAuditAction } from "@/so/utils/dtos/audit.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EEventEmitterKey } from "@/so/utils/enums/event-emitter.key";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { ERmqInjectionToken, ERmqPattern } from "@/so/utils/enums/queue.enum";
import { EPermissionKey, EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { EDefaultRecordTag } from "@/so/utils/enums/statuses/record-tag.enum";
import {
	EPReferredLanguage,
	ERecordCC,
	ERecordInitiation,
	ERecordInitiatorRole,
	ERecordReceiverType,
	ERecordSequenceType,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { EMailBoxRecordStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	ERecordGenerationPoint,
	TRecordTemplateType,
} from "@/so/utils/types/iam/record.type";
import { HttpService } from "@nestjs/axios";
import {
	BadRequestException,
	ConflictException,
	Inject,
	Injectable,
	Logger,
	NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import axios from "axios";
import * as Handlebars from "handlebars";
import { firstValueFrom } from "rxjs";
import { SendToRoDto } from "src/module/workflow/dtos/outgoing-instance.dto";
import { OutgoingInstanceRepository } from "src/module/workflow/repositories/outgoing-instance.repository";
import { RecordBoxRepository } from "src/module/workflow/repositories/recordbox.repository";
import { OutgoingInstanceService } from "src/module/workflow/services/outgoing-instance.service";
import { NonSmartRecordAssignmentService } from "src/module/workflow/services/non-smart-record-assignment.service";
import { sealMultipleMinioPdfsInWorker } from "src/module/workflow/services/seal-pdf";
import { generateReferenceNumber } from "src/utils/reference-number";
import { buildUnitTemplateSettingsPayload } from "src/module/record/services/resolve-template-settings";
import {
	buildLayoutSnapshot,
	getEffectiveLayoutMetadata,
	patchLayoutOverrides,
} from "src/module/template/utils/record-layout-settings";
import {
	getTemplateSettings,
	loadTemplateByCode,
} from "src/module/template/utils/load-template-settings";
import { DEFAULT_LETTER_TEMPLATE_CODE } from "src/module/template/utils/template-setting-keys";
import { PatchRecordLayoutOverridesDto } from "../dtos/record-layout-overrides.dto";
import { CcPositionTypeHelper } from "src/utils/cc-position-type.helper";
import {
	resolveLiveAttachmentFileInfoMap,
	resolveStoredAttachmentFileInfo,
} from "src/utils/record-attachment-dms.helper";
import {
	normalizeSkipOneLevel,
	recordRequestsSkipOneLevel,
	resolveSkipOneLevelOnUpdate,
} from "src/utils/skip-one-level";
import { DataSource, EntityManager, In } from "typeorm";
import {
	DelegationRecordDto,
	DraftRecordDto,
	type TDelegationApiPayload,
	UpdateDelegationDateRangeDto,
} from "../dtos/record-draft.dto";
import {
	DraftNonSmartRecordQueryParamsDto,
	RecordQueryParamsDto,
} from "../dtos/record-query.dto";
import {
	CreateRecordDto,
	RecordCCDto,
	RecordDto,
	SubmitTeamRecordDto,
	UploadNonSmartOfficeRecordDto,
	UploadRRecordStatusDto,
	UploadSelfNonSmartOfficeRecordDto,
} from "../dtos/record.dto";
import { FindRecordRepository } from "../repositories/find-record.repository";
import { RecordCollaboratorRepository } from "../repositories/record-collaborator.repository";
import { RecordElementRepository } from "../repositories/record-element.repository";
import { RecordPrefixRepository } from "../repositories/record-prefix.repository";
import { RecordRepository } from "../repositories/record.repository";
import { RecordTeamSubmissionService } from "./record-team-submission.service";
import { RecordSendingPolicyService } from "./record-sending-policy.service";
import { UtilService } from "./util.service";

export class ExportSubmissionType {
	recordId: string;
	user: TCurrentUser;
	isFromTeam?: boolean;
	manager: EntityManager;
	sendToRO: boolean;
	sendToRoDto?: SendToRoDto;
	isFromDirectRecordAdjustment?: boolean;
	initiatorSignatureId?: string;
	initiatorStampId?: string;
	forwardToPositionId?: string;
}

@Injectable()
export class RecordService extends TEntityCrudService<Record> {
	constructor(
		private readonly recordRepository: RecordRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileCrudService: FileUploadService,
		private readonly recordElementRepository: RecordElementRepository,
		private readonly transactionService: TransactionService,
		private readonly outgoingWorkflowService: OutgoingInstanceService,
		private readonly utilService: UtilService,
		private readonly recordCollaboratorRepository: RecordCollaboratorRepository,
		private eventEmitter: EventEmitter2,
		private readonly fileUploadService: FileUploadService,
		private readonly notificationService: NotificationService,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly notificationEventService: NotificationEventService,
		private readonly outgoingInstanceRepository: OutgoingInstanceRepository,
		private readonly recordPrefixRepository: RecordPrefixRepository,
		private readonly dataSource: DataSource,
		private readonly recordTeamSubmissionService: RecordTeamSubmissionService,
		private readonly nonSmartRecordAssignmentService: NonSmartRecordAssignmentService,
		private readonly ccPositionTypeHelper: CcPositionTypeHelper,
		private readonly recordSendingPolicyService: RecordSendingPolicyService,
	) {
		super(recordRepository, rmsRMQClient);
	}

	private buildCcList(
		ccs: RecordCC[],
		nonSmartReceivers: RecordNonSmartReceiver[],
	): Array<{
		prefix?: string;
		suffix?: string;
		receivers: RecordCC[];
		nonSmartReceivers: string[];
	}> {
		const grouped = new Map<
			string,
			{
				ccs: RecordCC[];
				prefix?: string;
				suffix?: string;
				minGroupOrder?: number;
			}
		>();
		const externalCCs = ccs.filter((cc) => cc.type === ERecordCC.EXTERNAL);
		for (const cc of externalCCs) {
			const key = `${cc.prefix ?? "null"}_${cc.suffix ?? "null"}`;
			if (!grouped.has(key)) {
				grouped.set(key, {
					ccs: [],
					prefix: cc.prefix,
					suffix: cc.suffix,
					minGroupOrder: cc.groupOrder,
				});
			} else {
				const group = grouped.get(key);
				if (
					cc.groupOrder !== undefined &&
					(group.minGroupOrder === undefined ||
						cc.groupOrder < group.minGroupOrder)
				) {
					group.minGroupOrder = cc.groupOrder;
				}
			}
			grouped.get(key).ccs.push(cc);
		}

		// Ensure groups exist for nonSmartReceivers even if there are no CCs
		const ccNonSmartReceivers = nonSmartReceivers.filter((r) => r.isCc);
		for (const nsr of ccNonSmartReceivers) {
			const key = `${nsr.prefix ?? "null"}_${nsr.suffix ?? "null"}`;
			if (!grouped.has(key)) {
				grouped.set(key, {
					ccs: [],
					prefix: nsr.prefix,
					suffix: nsr.suffix,
					minGroupOrder: nsr.groupOrder,
				});
			} else {
				const group = grouped.get(key);
				if (
					nsr.groupOrder !== undefined &&
					(group.minGroupOrder === undefined ||
						nsr.groupOrder < group.minGroupOrder)
				) {
					group.minGroupOrder = nsr.groupOrder;
				}
			}
		}

		return [...grouped.entries()]
			.map(([, groupData]) => ({
				prefix: groupData.prefix,
				suffix: groupData.suffix,
				receivers: groupData.ccs.sort(
					(a, b) => (a.order ?? 0) - (b.order ?? 0),
				),
				nonSmartReceivers: ccNonSmartReceivers
					.filter(
						(r) =>
							r.prefix === groupData.prefix && r.suffix === groupData.suffix,
					)
					.map((r) => r.name),
				_groupOrder: groupData.minGroupOrder,
			}))
			.sort((a, b) => (a._groupOrder ?? 0) - (b._groupOrder ?? 0))
			.map(({ _groupOrder, ...rest }) => rest);
	}

	private buildForYourReferenceList(
		ccs: RecordCC[],
		nonSmartReceivers: RecordNonSmartReceiver[],
	): Array<{
		prefix?: string;
		suffix?: string;
		groupOrder?: number;
		receivers: RecordCC[];
		nonSmartReceivers: string[];
	}> {
		const grouped = new Map<
			string,
			{
				ccs: RecordCC[];
				prefix?: string;
				suffix?: string;
				groupOrder?: number;
			}
		>();
		const groupKey = (
			groupOrder: number | undefined,
			prefix?: string,
			suffix?: string,
		) => `${groupOrder ?? "null"}_${prefix ?? "null"}_${suffix ?? "null"}`;

		const externalFYR = ccs.filter((cc) => cc.type === ERecordCC.EXTERNAL);
		for (const cc of externalFYR) {
			const key = groupKey(cc.groupOrder, cc.prefix, cc.suffix);
			if (!grouped.has(key)) {
				grouped.set(key, {
					ccs: [],
					prefix: cc.prefix,
					suffix: cc.suffix,
					groupOrder: cc.groupOrder,
				});
			}
			grouped.get(key).ccs.push(cc);
		}

		const fyrNonSmartReceivers = nonSmartReceivers.filter(
			(r) => r.isForYourReference,
		);
		for (const nsr of fyrNonSmartReceivers) {
			const key = groupKey(nsr.groupOrder, nsr.prefix, nsr.suffix);
			if (!grouped.has(key)) {
				grouped.set(key, {
					ccs: [],
					prefix: nsr.prefix,
					suffix: nsr.suffix,
					groupOrder: nsr.groupOrder,
				});
			}
		}

		return [...grouped.values()]
			.sort((a, b) => (a.groupOrder ?? 0) - (b.groupOrder ?? 0))
			.map((groupData) => ({
				prefix: groupData.prefix,
				suffix: groupData.suffix,
				groupOrder: groupData.groupOrder,
				receivers: groupData.ccs.sort(
					(a, b) => (a.order ?? 0) - (b.order ?? 0),
				),
				nonSmartReceivers: fyrNonSmartReceivers
					.filter(
						(r) =>
							r.groupOrder === groupData.groupOrder &&
							r.prefix === groupData.prefix &&
							r.suffix === groupData.suffix,
					)
					.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
					.map((r) => r.name),
			}));
	}

	async findRecordDetail(id: string, isDelegaionRecord = false) {
		const record = await this.recordRepository.findOne(id);
		if (!record) {
			return { file: null, fileInfo: null };
		}

		if (isDelegaionRecord && !record.isDelegation) {
			throw new BadRequestException("record_not_marked_for_delegation");
		}

		const currentContent = record.content?.find((c) => c.isCurrent);
		const currentAttachments = (currentContent?.recordAttachments ?? []).filter(
			(item) => item.isCurrent !== false,
		);

		const liveFileInfoByAttachmentId = await resolveLiveAttachmentFileInfoMap(
			this.dataSource.manager,
			record.id,
			currentAttachments,
		);

		const itemsWithPresigned = await Promise.all(
			currentAttachments.map(async (item) => {
				const resolved =
					(item.id && liveFileInfoByAttachmentId.get(item.id)) || null;
				const fileInfo =
					resolved?.fileInfo ??
					resolveStoredAttachmentFileInfo(item) ??
					item.fileInfo;
				if (!fileInfo) return null;
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return {
					...item,
					fileInfo: info,
					documentName: resolved?.documentName ?? null,
					sourceDocumentId:
						resolved?.sourceDocumentId ?? item.sourceDocumentId ?? null,
					presigned,
				};
			}),
		);

		const repliesWithPresigned = await Promise.all(
			(record.recordReplies ?? []).map(async (reply) => {
				if (!reply.attachment?.bucket) {
					return { ...reply, attachment: reply.attachment ?? null };
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(reply.attachment);
				return {
					...reply,
					attachment: { fileInfo: info, presigned },
				};
			}),
		);

		const ccList = this.buildCcList(
			currentContent?.ccs.filter((c) => !c.isForYourReference) ?? [],
			currentContent?.nonSmartReceivers.filter((r) => !r.isForYourReference) ??
				[],
		);

		const forYourReferenceList = this.buildForYourReferenceList(
			currentContent?.ccs.filter((c) => c.isForYourReference) ?? [],
			currentContent?.nonSmartReceivers.filter((r) => r.isForYourReference) ??
				[],
		);

		const sortedNonSmartReceivers = [
			...(currentContent?.nonSmartReceivers ?? []),
		].sort(
			(a, b) =>
				(a.groupOrder ?? 0) - (b.groupOrder ?? 0) ||
				(a.order ?? 0) - (b.order ?? 0),
		);

		const collaborators = record.collaborators?.filter(
			(c) => c.employeePositionId !== record.initiatorId,
		);

		const { recordReplies: _recordReplies, ...recordWithoutReplies } = record;

		return this.enrichWithCanSkipLevel({
			...recordWithoutReplies,
			collaborators,
			replies: repliesWithPresigned,
			content: [
				{
					...currentContent,
					nonSmartReceivers: sortedNonSmartReceivers,
					recordAttachments: itemsWithPresigned.filter(Boolean),
				},
			],
			ccList,
			forYourReferenceList,
		});
	}

	private async enrichWithCanSkipLevel<
		T extends {
			initiatorPositionId?: string | null;
			unitId?: string | null;
		},
	>(record: T): Promise<T & { canSkipLevel: boolean }> {
		const canSkipLevel =
			await this.outgoingInstanceRepository.canSkipOneLevelForRecord(
				record.initiatorPositionId,
				record.unitId,
			);
		return { ...record, canSkipLevel };
	}

	async testAudit() {
		this.rmsRMQClient.emit(ERmqPattern.SAVE_AUDIT, {
			test: "test audit message",
		});
		this.rmsRMQClient.emit(ERmqPattern.SEND_SMS, {
			test: "test audit message",
		});
	}

	async findRecords(
		queryDto: QueryParamsDto<Record>,
		recordQuery: RecordQueryParamsDto,
	): Promise<any> {
		return await this.findRecordRepository.findRecords(queryDto, recordQuery);
	}

	async create(
		itemData: CreateRecordDto,
		user?: TCurrentUser,
		manager?: EntityManager,
	): Promise<any> {
		itemData.userId = user.employee.id;
		itemData.unitId = user.employee.unitId;
		itemData.cc = itemData.cc?.filter((c) => c.type !== ERecordCC.EXTERNAL);
		await this.recordSendingPolicyService.assertCanPersist(
			itemData,
			user,
			manager,
		);

		await this.applySkipOneLevelForPersist(itemData, user);

		const record = await this.recordRepository.initiateRecordWithManager(
			itemData,
			user,
			manager,
		);
		return this.enrichWithCanSkipLevel(record);
	}

	async update(
		id: string,
		itemData: CreateRecordDto,
		user?: TCurrentUser,
		manager?: EntityManager,
	): Promise<any> {
		itemData.userId = user.employee.id;
		itemData.unitId = user.employee.unitId;
		itemData.cc = itemData.cc?.filter((c) => c.type !== ERecordCC.EXTERNAL);
		await this.recordSendingPolicyService.assertCanPersist(
			itemData,
			user,
			manager,
		);

		const draftRecord = await this.recordRepository.getDraftRecord(
			id,
			false,
			manager,
			true,
		);
		await this.applySkipOneLevelForPersist(itemData, user, draftRecord);

		const record = await this.recordRepository.updateRecordWithManager(
			id,
			itemData,
			user,
			manager,
		);
		return this.enrichWithCanSkipLevel(record);
	}

	async testGenerateTemplate(recordId: string, res) {
		const resp = this.generateAndUploadRecordPdf(
			ERecordGenerationPoint.REGENERATE,
			recordId,
		).then((resp) => {
			if (resp.status) {
				res.set({
					"Content-Type": "application/pdf",
					"Content-Disposition": "attachment; filename = record.pdf",
					"Content-Length": resp.buffer?.length?.toString(),
				});
				res.send(resp?.buffer);
			} else {
				res.status(404).json(
					resp.error || {
						error: "Record not found or PDF generation failed",
					},
				);
			}
		});
	}

	async createDelegationRecord(
		delegationRecordDto: DelegationRecordDto,
		user: TCurrentUser,
	) {
		// const hasApproved = await this.recordRepository.hasApprovedDelegation(
		// 	user.employee.position.employeePositionId,
		// );
		// if (hasApproved) {
		// 	throw new BadRequestException("approved_delegation_exists");
		// }

		let delegatedEmployeePosition: EmployeePosition;
		let record: Record | undefined;
		let delegationId: string | undefined;
		let recordId: string | undefined;

		try {
			await this.transactionService.executeInTransaction(async (qr) => {
				const manager = qr.manager;
				delegatedEmployeePosition =
					await this.getDelegatedEmployeePositionForDelegation(
						manager,
						delegationRecordDto.delegationDto.employeePositionId,
					);
				const createRecordPayload: CreateRecordDto =
					await this.buildDelegationTemplatePayload(
						manager,
						user,
						delegationRecordDto,
						delegatedEmployeePosition,
					);

				record = await this.recordRepository.initiateRecordWithManager(
					createRecordPayload,
					user,
					manager,
				);

				await this.processSubmission({
					recordId: record.id,
					user,
					manager,
					sendToRO: true,
					sendToRoDto: {
						signatureId: delegationRecordDto.signatureId,
						stampId: delegationRecordDto.stampId,
					},
				});

				recordId = record.id;
			});

			const iamDelegationPayload: TDelegationApiPayload = {
				positionId: delegatedEmployeePosition.positionId,
				employeeId: delegatedEmployeePosition.employeeId,
				unitId: user.employee.unitId,
				delegatorId: user.employee.position.employeePositionId,
				startDate: delegationRecordDto.delegationDto.from,
				endDate: delegationRecordDto.delegationDto.to,
				delegationLetterId: recordId,
			};

			const delegation =
				await this.callDelegateFromRecordApi(iamDelegationPayload);
			delegationId = delegation?.id;

			this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
				recordId,
				key: ERecordGenerationPoint.WITH_INITIATOR_SIGNATURE,
			});

			return { recordId };
		} catch (error) {
			if (recordId) {
				await this.reverseDelegation(recordId, delegationId);
			}
			throw error;
		}
	}

	private async buildDelegationTemplatePayload(
		manager: EntityManager,
		user: TCurrentUser,
		delegationRecordDto: DelegationRecordDto,
		delegatedEmployeePosition: EmployeePosition,
	) {
		const { template, tag } = await this.getDelegationTemplate(
			manager,
			user.employee.unitId,
			delegationRecordDto.locale ?? "am",
		);

		const [{ suffix, prefix }, { suffixCC, prefixCC }] = await Promise.all([
			this.recordRepository.getUnitSuffixAndPrefix(
				user.employee.unitId,
				delegationRecordDto.locale,
				manager,
			),
			this.recordRepository.getUnitSuffixAndPrefixForCC(
				user.employee.unitId,
				delegationRecordDto.locale,
				manager,
			),
		]);

		const lang = delegationRecordDto.locale ?? EPReferredLanguage.AM;

		const compiled = Handlebars.compile(template.body, {
			noEscape: false,
			strict: true,
		});

		const ethioipianFromDate = await formatEthiopianDateAmharic(
			new Date(delegationRecordDto.delegationDto.from).getTime(),
			true,
		);
		const ethioipianFromDateTime = await formatEthiopianDateAmharic(
			new Date(delegationRecordDto.delegationDto.from).getTime(),
		);
		const ethioipianToDate = await formatEthiopianDateAmharic(
			new Date(delegationRecordDto.delegationDto.to).getTime(),
			true,
		);
		const ethioipianToDateTime = await formatEthiopianDateAmharic(
			new Date(delegationRecordDto.delegationDto.to).getTime(),
		);

		const placeholders = {
			delegatorName: user.name?.[lang],
			delegatorDepartment: user.employee.position.name[lang],
			delegateeName: delegatedEmployeePosition.employee.name[lang],
			delegateeDepartment: delegatedEmployeePosition.position.name[lang],
			startDate:
				lang === "am"
					? ethioipianFromDate
					: delegationRecordDto.delegationDto.from.toLocaleDateString("en-US"),
			endDate:
				lang === "am"
					? ethioipianToDate
					: delegationRecordDto.delegationDto.to.toLocaleDateString("en-US"),
			startDateTime:
				lang === "am"
					? ethioipianFromDateTime
					: delegationRecordDto.delegationDto.from.toLocaleString("en-US"),
			endDateTime:
				lang === "am"
					? ethioipianToDateTime
					: delegationRecordDto.delegationDto.to.toLocaleString("en-US"),
		};

		const createRecordPayload: CreateRecordDto = {
			recordType: ERecordType.INTERNAL,
			initiationType: ERecordInitiation.SELF,
			initiatedAs: ERecordInitiatorRole.SELF,
			preferredLanguage: lang,
			subject: template.subject,
			body: compiled(placeholders),
			cc:
				delegationRecordDto.cc?.map((cc) => ({
					type: cc.type,
					unitId: cc.unitId,
					positionId: cc.positionId,
					employeePositionId: cc.employeePositionId,
					isForYourReference: false,
					prefix: undefined,
					suffix: undefined,
				})) ?? [],
			ccPositionTypeIds: delegationRecordDto.ccPositionTypeIds,
			toEmployees: [delegatedEmployeePosition.id],
			toPositions: [],
			isDelegation: true,
			isWithTeamSignature: false,
			headerId: template.headerId,
			footerId: template.footerId,
			recordTemplateId: template.id,
			letterName: `Delegation Letter of ${user?.name?.en ?? user?.username ?? "User"}`,
			sincerelyText: template.sincerelyText,
			collaborators: [],
			recordTagIds: [tag.id],
			receivingUnitIds: [],
			inReplyToId: undefined,
			inReplyToIncomingInstanceId: undefined,
			suffix: suffix,
			prefix: prefix,
			suffixCC: suffixCC,
			prefixCC: prefixCC,
			userId: user.employee.id,
			unitId: user.employee.unitId,
			receiverList: [],
			ccList: [],
		};
		return createRecordPayload;
	}

	async updateDelegationRecordDateRange(
		recordId: string,
		payload: UpdateDelegationDateRangeDto,
		user: TCurrentUser,
	) {
		await this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;
			const delegationContext =
				await this.recordRepository.getDelegationDateRangeUpdateContext(
					recordId,
					user,
					manager,
				);

			const delegatedEmployeePosition =
				await this.getDelegatedEmployeePositionForDelegation(
					manager,
					payload.employeePositionId,
				);

			const { template } = await this.getDelegationTemplate(
				manager,
				delegationContext.unitId,
				payload.locale ?? EPReferredLanguage.AM,
			);

			const [{ suffix, prefix }, { suffixCC, prefixCC }] = await Promise.all([
				this.recordRepository.getUnitSuffixAndPrefix(
					user.employee.unitId,
					payload.locale ?? EPReferredLanguage.AM,
					manager,
				),
				this.recordRepository.getUnitSuffixAndPrefixForCC(
					user.employee.unitId,
					payload.locale ?? EPReferredLanguage.AM,
					manager,
				),
			]);

			const body = await this.buildDelegationBody({
				templateBody: template.body,
				from: payload.from,
				to: payload.to,
				user,
				delegatedEmployeePosition,
				locale: payload.locale,
			});

			await this.recordRepository.updateDelegationRecordBody(
				delegationContext.recordContentId,
				{
					body,
					suffix: suffix,
					prefix: prefix,
					suffixCC: suffixCC,
					prefixCC: prefixCC,
					sincerelyText: template.sincerelyText,
					subject: template.subject,
				},
				manager,
			);

			await this.recordRepository.updateDelegationEditArtifacts(
				delegationContext.recordContentId,
				delegationContext.version,
				{
					cc: payload.cc,
					ccPositionTypeIds: payload.ccPositionTypeIds,
					recordId: delegationContext.recordId,
					signatureId: payload.signatureId,
					stampId: payload.stampId,
					locale: payload.locale,
					toEmployees: [delegatedEmployeePosition.id],
					unitId: user.employee.unitId,
				},
				user,
				manager,
			);

			await this.processSubmission(
				{
					recordId: recordId,
					user,
					manager,
					sendToRO: true,
					sendToRoDto: {
						signatureId: payload.signatureId,
						stampId: payload.stampId,
					},
				},
				true,
			);

			await this.callPatchDelegationDatesFromRecordApi({
				recordId,
				startDate: payload.from,
				endDate: payload.to,
				employeeId: delegatedEmployeePosition.employeeId,
				positionId: delegatedEmployeePosition.positionId,
			});

			this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
				recordId,
				key: ERecordGenerationPoint.REGENERATE,
			});
			return { recordId };
		});
	}

	async removeDelegationLetter(recordId: string) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record =
				await this.recordRepository.getDelegationRecordWithRecordBox(
					recordId,
					qr.manager,
				);

			if (!record) {
				throw new NotFoundException("record_not_found");
			}

			if (!record.isDelegation) {
				throw new BadRequestException("record_not_marked_for_delegation");
			}

			const latestRecordBox = record.recordBoxes?.sort(
				(a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
			)[0];

			if (latestRecordBox?.status === EMailBoxRecordStatus.DRAFT) {
				await this.recordRepository.deleteRecordByIdForDelegationRollback(
					recordId,
					qr.manager,
				);
			}
		});
	}
	private async reverseDelegation(
		recordId: string,
		delegationEmployeePositionId?: string,
	) {
		await this.recordRepository.deleteRecordByIdForDelegationRollback(
			recordId,
			this.dataSource.manager,
		);

		if (!delegationEmployeePositionId) return;

		await this.callRevertPendingEmployeePositionApi(
			delegationEmployeePositionId,
		);
	}

	private async callRevertPendingEmployeePositionApi(
		employeePositionId: string,
	) {
		const baseUrl = process.env.IAM_SERVICE_URL ?? process.env.IAM_BASE_URL;

		if (!baseUrl) {
			throw new BadRequestException("iam_service_url_not_configured");
		}

		const apiKey = process.env.API_KEY;
		if (!apiKey) {
			throw new BadRequestException("api_key_not_configured");
		}

		try {
			const response = await axios.post(
				`${baseUrl.replace(/\/$/, "")}/employee-positions/revert-pending-employee-position`,
				{ id: employeePositionId },
				{
					headers: {
						"x-api-key": apiKey,
					},
				},
			);

			if (!response.status) {
				throw new BadRequestException(
					"revert_pending_employee_position_api_call_failed",
				);
			}

			return response.data;
		} catch (error: any) {
			const errorMessage = error.response?.data?.message || error.message;
			throw new BadRequestException(errorMessage);
		}
	}

	private async getDelegationTemplate(
		manager: EntityManager,
		unitId: string,
		locale: string,
	) {
		const [template, tag] = await Promise.all([
			manager.getRepository(RecordTemplate).findOne({
				where: {
					key: `delegation_${unitId}`,
					unitId,
					locale,
				},
			}),
			manager.getRepository(RecordTag).findOne({
				where: {
					key: EDefaultRecordTag.DELEGATION,
				},
				select: {
					id: true,
				},
			}),
		]);

		if (!template || !tag) {
			throw new BadRequestException("delegation_template_not_found");
		}

		if (!template.body || !template.subject) {
			throw new BadRequestException("delegation_template_not_found");
		}

		return { template, tag };
	}

	private async getUnitConfiguration(unitId: string, manager: EntityManager) {
		return await manager.getRepository(UnitConfiguration).findOne({
			where: { unitId },
		});
	}
	private async buildDelegationBody(params: {
		templateBody: string;
		from: Date;
		to: Date;
		user: TCurrentUser;
		delegatedEmployeePosition: EmployeePosition;
		locale: EPReferredLanguage;
	}) {
		const compiled = Handlebars.compile(params.templateBody, {
			noEscape: false,
			strict: true,
		});

		const ethioipianFromDate = await formatEthiopianDateAmharic(
			new Date(params.from).getTime(),
			true,
		);
		const ethioipianFromDateTime = await formatEthiopianDateAmharic(
			new Date(params.from).getTime(),
		);
		const ethioipianToDate = await formatEthiopianDateAmharic(
			new Date(params.to).getTime(),
			true,
		);
		const ethioipianToDateTime = await formatEthiopianDateAmharic(
			new Date(params.to).getTime(),
		);

		const placeholders = {
			delegatorName: params.user.name?.[params.locale],
			delegatorDepartment: params.user.employee.position.name?.[params.locale],
			delegateeName:
				params.delegatedEmployeePosition.employee.name?.[params.locale],
			delegateeDepartment:
				params.delegatedEmployeePosition.position.name?.[params.locale],
			startDate:
				params.locale === "am"
					? ethioipianFromDate
					: params.from.toLocaleDateString("en-US"),
			endDate:
				params.locale === "am"
					? ethioipianToDate
					: params.to.toLocaleDateString("en-US"),
			startDateTime:
				params.locale === "am"
					? ethioipianFromDateTime
					: params.from.toLocaleString("en-US"),
			endDateTime:
				params.locale === "am"
					? ethioipianToDateTime
					: params.to.toLocaleString("en-US"),
		};

		return compiled(placeholders);
	}

	private async getDelegatedEmployeePositionForDelegation(
		manager: EntityManager,
		employeePositionId: string,
	) {
		const employeePosition = await manager
			.getRepository(EmployeePosition)
			.findOne({
				where: {
					id: employeePositionId,
					isCurrent: true,
				},
				select: {
					id: true,
					employeeId: true,
					positionId: true,
					employee: {
						name: true,
					},
					position: {
						name: true,
					},
				},
				relations: {
					employee: true,
					position: true,
				},
			});

		if (!employeePosition) {
			throw new BadRequestException("delegated_employee_position_not_found");
		}

		return employeePosition;
	}

	private async callDelegateFromRecordApi(payload: TDelegationApiPayload) {
		try {
			const baseUrl = process.env.IAM_SERVICE_URL ?? process.env.IAM_BASE_URL;

			if (!baseUrl) {
				throw new BadRequestException("iam_service_url_not_configured");
			}

			const apiKey = process.env.API_KEY;
			if (!apiKey) {
				throw new BadRequestException("api_key_not_configured");
			}

			const response = await axios.post(
				`${baseUrl.replace(/\/$/, "")}/employee-positions/delegate-from-record`,
				payload,
				{
					headers: {
						"x-api-key": apiKey,
					},
				},
			);

			return response.data;
		} catch (error: any) {
			const errorMessage = error.response?.data?.message || error.message;
			throw new BadRequestException(errorMessage);
		}
	}

	private async callPatchDelegationDatesFromRecordApi(payload: {
		recordId: string;
		startDate: Date;
		endDate: Date;
		employeeId: string;
		positionId: string;
	}) {
		try {
			const baseUrl = process.env.IAM_SERVICE_URL ?? process.env.IAM_BASE_URL;

			if (!baseUrl) {
				throw new BadRequestException("iam_service_url_not_configured");
			}

			const apiKey = process.env.API_KEY;
			if (!apiKey) {
				throw new BadRequestException("api_key_not_configured");
			}

			const response = await axios.patch(
				`${baseUrl.replace(/\/$/, "")}/employee-positions/delegation-date-from-record`,
				payload,
				{
					headers: {
						"x-api-key": apiKey,
					},
				},
			);

			return response.data;
		} catch (error: any) {
			const errorMessage = error.response?.data?.message || error.message;
			throw new BadRequestException(errorMessage);
		}
	}

	async previewDelegationPdf(
		dto: DelegationRecordDto,
		user: TCurrentUser,
		frontendBaseUrl?: string | null,
	): Promise<Buffer> {
		const manager = this.dataSource.manager;

		const delegatedEmployeePosition =
			await this.getDelegatedEmployeePositionForDelegation(
				manager,
				dto.delegationDto.employeePositionId,
			);

		const createRecordPayload = await this.buildDelegationTemplatePayload(
			manager,
			user,
			dto,
			delegatedEmployeePosition,
		);

		const lang = dto.locale ?? EPReferredLanguage.AM;

		const [header, footer, manualCcNames] = await Promise.all([
			createRecordPayload.headerId
				? manager.getRepository(RecordHeader).findOne({
						where: { id: createRecordPayload.headerId },
						select: { fileInfo: true },
					})
				: Promise.resolve(null),
			createRecordPayload.footerId
				? manager.getRepository(RecordFooter).findOne({
						where: { id: createRecordPayload.footerId },
						select: { fileInfo: true },
					})
				: Promise.resolve(null),
			this.resolveDelegationManualCcPreviewNames(
				manager,
				createRecordPayload.cc ?? [],
				lang,
			),
		]);

		const ccPositionTypeIds = [
			...new Set((dto.ccPositionTypeIds ?? []).filter(Boolean)),
		];

		const toName = delegatedEmployeePosition.employee.name[lang];
		let internalCC = [...manualCcNames];

		if (ccPositionTypeIds.length) {
			const previewCcNames =
				await this.ccPositionTypeHelper.resolveDisplayNamesFromPositionTypes(
					ccPositionTypeIds,
					user,
					{
						lang: lang as EPReferredLanguage,
						excludeEmployeePositionIds: [delegatedEmployeePosition.id],
						excludeNames: toName ? [toName, ...internalCC] : internalCC,
						manager,
					},
				);
			internalCC = [...internalCC, ...previewCcNames];
		}

		const draftRecord: DraftRecordDto = {
			preferredLanguage: createRecordPayload.preferredLanguage,
			recordType: createRecordPayload.recordType,
			unitId: createRecordPayload.unitId,
			collaborators: [],
			header: header?.fileInfo,
			footer: footer?.fileInfo,
			seal: undefined,
			content: {
				body: createRecordPayload.body,
				subject: createRecordPayload.subject,
				suffix: createRecordPayload.suffix,
				prefix: createRecordPayload.prefix,
				suffixCC: createRecordPayload.suffixCC,
				prefixCC: createRecordPayload.prefixCC,
				sincerelyText: createRecordPayload.sincerelyText,
				to: [toName],
				from: [],
				internalCC,
				externalCC: [],
				isWithDelegateSignature: false,
				recordTags: [],
			} as any,
		};

		const resp = await this.utilService.previewRecordPdf(
			draftRecord,
			frontendBaseUrl,
		);

		if (!resp.status) {
			throw new BadRequestException(
				"delegation_pdf_generation_failed",
				resp.error,
			);
		}
		return resp.buffer;
	}

	async previewPdf(
		record: DraftRecordDto,
		user: TCurrentUser,
		frontendBaseUrl?: string | null,
	) {
		record.unitId = record.unitId?.trim() || user.employee.unitId;
		const recordTypeKey =
			record.recordType === ERecordType.INTERNAL_MEMO
				? ERecordType.INTERNAL_MEMO
				: ERecordType.INTERNAL;

		const [{ prefix, suffix }, { prefixCC, suffixCC }] = await Promise.all([
			this.recordRepository.getUnitSuffixAndPrefix(
				user.employee.unitId,
				record.preferredLanguage,
				undefined,
				recordTypeKey,
			),
			this.recordRepository.getUnitSuffixAndPrefixForCC(
				user.employee.unitId,
				record.preferredLanguage,
				undefined,
				recordTypeKey,
			),
		]);

		// record.content.prefix = prefix;
		record.content.suffix = suffix;
		// record.content.prefixCC = prefixCC;
		record.content.suffixCC = suffixCC;

		const ccPositionTypeIds = [
			...new Set(
				[
					...(record.ccPositionTypeIds ?? []),
					...(record.content.ccPositionTypeIds ?? []),
				].filter(Boolean),
			),
		];

		if (ccPositionTypeIds.length) {
			const existingNames = this.collectExistingCcDisplayNames(record);
			const existingEmployeePositionIds =
				this.collectExistingCcEmployeePositionIds(record);
			const previewCcNames =
				await this.ccPositionTypeHelper.resolveDisplayNamesFromPositionTypes(
					ccPositionTypeIds,
					user,
					{
						lang: record.preferredLanguage,
						excludeEmployeePositionIds: existingEmployeePositionIds,
						excludeNames: existingNames,
					},
				);
			if (previewCcNames.length > 0) {
				record.content.internalCC = [
					...(record.content.internalCC ?? []),
					...previewCcNames,
				];
			}
		}

		const resp = await this.utilService.previewRecordPdf(
			record,
			frontendBaseUrl,
		);

		if (!resp.status) {
			throw new BadRequestException("record_pdf_generation_failed", resp.error);
		}
		return resp.buffer;
	}

	private collectExistingCcDisplayNames(record: DraftRecordDto): string[] {
		const names: string[] = [];
		for (const name of record.content.internalCC ?? []) {
			if (name) names.push(name);
		}
		for (const group of record.content.ccList ?? []) {
			for (const receiver of group.receivers ?? []) {
				if (typeof receiver.name === "string" && receiver.name) {
					names.push(receiver.name);
				}
			}
		}
		return names;
	}

	private collectExistingCcEmployeePositionIds(
		record: DraftRecordDto,
	): string[] {
		const ids: string[] = [];
		for (const group of record.content.ccList ?? []) {
			for (const receiver of group.receivers ?? []) {
				const employeePositionId = (
					receiver as {
						employeePositionId?: string;
					}
				)?.employeePositionId;
				if (employeePositionId) {
					ids.push(employeePositionId);
				}
			}
		}
		return ids;
	}

	/** Resolves manually selected delegation CC rows to display names for PDF preview. */
	private async resolveDelegationManualCcPreviewNames(
		manager: EntityManager,
		cc: RecordCCDto[],
		lang: EPReferredLanguage,
	): Promise<string[]> {
		if (!cc?.length) {
			return [];
		}

		const names: string[] = [];
		const seen = new Set<string>();

		const employeePositionIds = cc
			.map((row) => row.employeePositionId)
			.filter((id): id is string => !!id);

		if (employeePositionIds.length) {
			const byIdEmployeePosition = await manager
				.getRepository(EmployeePosition)
				.find({
					where: { id: In(employeePositionIds) },
					relations: { employee: true },
				});
			const employeePositionById = new Map(
				byIdEmployeePosition.map((ep) => [ep.id, ep]),
			);

			for (const id of employeePositionIds) {
				const name = this.employeeDisplayName(
					employeePositionById.get(id)?.employee?.name,
					lang,
				);
				if (name && !seen.has(name.toLowerCase())) {
					seen.add(name.toLowerCase());
					names.push(name);
				}
			}
		}

		const positionIds = [
			...new Set(
				cc
					.filter((row) => !row.employeePositionId && row.positionId)
					.map((row) => row.positionId as string),
			),
		];

		if (positionIds.length) {
			const holders = await manager
				.getRepository(EmployeePosition)
				.createQueryBuilder("ep")
				.innerJoinAndSelect(
					"ep.employee",
					"employee",
					"employee.isCurrent = true",
				)
				.where("ep.isCurrent = true")
				.andWhere("ep.status = :status", {
					status: EEmployeePositionStatus.APPROVED,
				})
				.andWhere("ep.positionId IN (:...positionIds)", { positionIds })
				.getMany();

			const holderByPositionId = new Map<string, EmployeePosition>();
			for (const holder of holders) {
				if (holder.positionId && !holderByPositionId.has(holder.positionId)) {
					holderByPositionId.set(holder.positionId, holder);
				}
			}

			for (const positionId of positionIds) {
				const name = this.employeeDisplayName(
					holderByPositionId.get(positionId)?.employee?.name,
					lang,
				);
				if (name && !seen.has(name.toLowerCase())) {
					seen.add(name.toLowerCase());
					names.push(name);
				}
			}
		}

		return names;
	}

	private employeeDisplayName(
		name: LocaleValidationDto | undefined,
		lang: EPReferredLanguage,
	): string | undefined {
		if (!name) {
			return undefined;
		}
		return name[lang] ?? name.am ?? name.en;
	}

	private populateFromUnitConfig(
		record: DraftRecordDto,
		unitConfig: UnitConfiguration,
	) {
		const lang = record.preferredLanguage ?? "am";
		record.content.prefix =
			unitConfig.internalPrefix?.[lang] ?? unitConfig.internalPrefix?.am;
		record.content.suffix =
			unitConfig.internalSuffix?.[lang] ?? unitConfig.internalSuffix?.am;
		record.content.prefixCC =
			unitConfig.internalPrefixCC?.[lang] ?? unitConfig.internalPrefixCC?.am;
		record.content.suffixCC =
			unitConfig.internalSuffixCC?.[lang] ?? unitConfig.internalSuffixCC?.am;
	}

	async regeneratePdf(
		recordId: string,
		user: TCurrentUser,
		fromAdmin = false,
		frontendBaseUrl?: string | null,
	) {
		const layoutContext =
			await this.recordRepository.getRecordLayoutContext(recordId);

		if (layoutContext.isFinalLookGenerated && !fromAdmin) {
			throw new BadRequestException("record_cannot_be_regenerated");
		}

		if (fromAdmin) {
			await this.freezeRecordLayoutSnapshot(recordId);
		}

		const resp = await this.utilService.generateRecordPdf(
			recordId,
			frontendBaseUrl,
		);

		if (!resp.status) {
			throw new BadRequestException("record_pdf_generation_failed", resp.error);
		}

		const buffer = resp.buffer;

		const fileInfo = await this.fileCrudService.uploadBuffer(
			`${process.env.MINIO_BUCKET}`,
			`${fromAdmin ? EMinioBucket.ADMIN_REGENERATED_RECORDS : EMinioBucket.REGENERATED_RECORDS}`,
			buffer as any,
			recordId,
			{
				contentType: EBase64Type.PDF,
			},
		);

		await this.recordRepository.updateFileInfo({
			recordId: recordId,
			minioFileInfo: fileInfo,
		});

		const hasSeal = !!(
			resp.record?.attachmentSeal || resp.record?.content?.seal
		);
		const hasSignatures =
			resp.record?.unit?.attachSignatureOnAttachment &&
			resp.record.collaboratorSignatures.length > 0;
		const hasAttachments = !!resp.record?.content?.attachments?.length;

		console.log(
			"hasSeal",
			hasSeal,
			"hasSignatures",
			hasSignatures,
			"hasAttachments",
			hasAttachments,
		);

		if ((hasSeal || hasSignatures) && hasAttachments) {
			await this.attachSeaLToAttachmentsAndUpload(resp);
		}

		// res.set({
		// 	"Content-Type": "application/pdf",
		// 	"Content-Disposition": "attachment; filename = record.pdf",
		// 	"Content-Length": buffer.length.toString(),
		// });

		// res.send(buffer);
	}

	async getMyRecordView(
		recordId: string,
		user: TCurrentUser,
		frontendBaseUrl?: string | null,
	) {
		const myRecord = await this.recordRepository.getRecordICanSee(
			recordId,
			user,
		);

		// if (myRecord.initiatorId !== user.employee.position.employeePositionId) {
		// 	throw new BadRequestException("only_initiator_can_view_record");
		// }

		// if (
		// 	myRecord.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT] &&
		// 	myRecord.statusKey !== RecordStatusLabel[ERecordStatus.ADJUSTMENT] &&
		// 	myRecord.statusKey !== RecordStatusLabel[ERecordStatus.RETURNED]
		// ) {
		// 	throw new BadRequestException("record_must_be_in_draft_status");
		// }

		const buffer = await this.utilService.generateRecordPdf(
			recordId,
			frontendBaseUrl,
		);

		if (!buffer.status) {
			throw new BadRequestException(
				"record_pdf_generation_failed",
				buffer.error,
			);
		}

		return buffer.buffer;
	}

	async testPdfGeneration(
		recordId: string,
		user: TCurrentUser,
		frontendBaseUrl?: string | null,
	) {
		const buffer = await this.utilService.generateRecordPdf(
			recordId,
			frontendBaseUrl,
		);

		if (!buffer.status) {
			throw new BadRequestException(
				"record_pdf_generation_failed",
				buffer.error,
			);
		}

		return buffer.buffer;
	}

	async playgroundRecordPdf(
		recordId: string,
		hbsTemplate: string,
		frontendBaseUrl?: string | null,
	) {
		const buffer = await this.utilService.playgroundRecordPdf(
			recordId,
			hbsTemplate,
			frontendBaseUrl,
		);

		if (!buffer.status) {
			throw new BadRequestException(
				"record_pdf_generation_failed",
				buffer.error,
			);
		}

		return buffer.buffer;
	}

	async currentRecordSequence(user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			let ref: string;
			try {
				const unitMetadata = await this.recordRepository.findUnitPrefix(
					user.employee.unitId,
					qr.manager,
				);
				const referenceNumber = await generateReferenceNumber(
					{ am: unitMetadata.referenceNumberPrefix },
					user.employee.unitId,
					qr.manager,
					ERecordSequenceType.INTERNAL,
				);
				ref = referenceNumber;
				throw new BadRequestException();
			} catch (error) {}
			return { ref };
		});
	}

	async addNonSmartOfficeRecordByRO(
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		return await this.nonSmartRecordAssignmentService.addNonSmartCore(
			payload,
			user,
		);
	}

	async updateNonSmartOfficeRecordByRO(
		recordId: string,
		payload: UploadNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		return await this.nonSmartRecordAssignmentService.updateNonSmartCore(
			recordId,
			payload,
			user,
		);
	}

	async addSelfNonSmartOfficeRecord(
		payload: UploadSelfNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		const minioResponse = await this.fileUploadService.getUploadPresigned(
			payload.fileInfo,
			EMinioBucket.SELF_UPLOADED_NON_SMART_RECORDS,
		);

		let prefix: RecordPrefix | null = null;

		if (payload.recordPrefixId) {
			prefix = await this.recordPrefixRepository.findOne(
				payload.recordPrefixId,
			);
			if (!prefix) {
				throw new BadRequestException("record_prefix_not_found");
			}
		}

		const record = await this.recordRepository.uploadSelfNonSmartOfficeRecord(
			{
				...payload,
				fileInfo: minioResponse.fileInfo,
			},
			user,
			undefined,
			prefix,
		);

		return {
			recordId: record.id,
			contentId: record.content?.find((c) => c.isCurrent)?.id,
			...minioResponse,
		};
	}

	async updateSelfNonSmartOfficeRecordByRO(
		recordId: string,
		payload: UploadSelfNonSmartOfficeRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;

			const record = await this.recordRepository.getNonSmartOfficeRec(
				recordId,
				user,
				manager,
			);

			if (record.recordBoxes.length) {
				throw new BadRequestException("record_already_started_assignment");
			}

			await this.recordRepository.deleteRecord(recordId, manager);

			let minioResponse: { presigned: string; fileInfo: MinioFileOptions };
			if (payload.fileInfo)
				minioResponse = await this.fileUploadService.getUploadPresigned(
					payload.fileInfo,
					EMinioBucket.NON_SMART_RECORDS,
				);

			payload.id = record.id;
			payload.createdAt = record.createdAt;
			payload.amharicCreatedAt = record.amharicCreatedAt;
			payload.preferredLanguage = record.preferredLanguage;
			await this.recordRepository.uploadSelfNonSmartOfficeRecord(
				payload,
				user,
				manager,
				record.recordPrefix,
			);

			return {
				...minioResponse,
				recordId,
				recordContentId: record?.content?.find((x) => x.isCurrent)?.id,
			};
		});
	}

	async delete(id: string, user?: TCurrentUser) {
		return await this.transactionService.executeInTransaction(
			async (qr): Promise<any> => {
				const record = await this.recordRepository.findRecord(id);
				if (!record) {
					throw new BadRequestException("item_not_found");
				}

				if (!canUserActAsRecordInitiator(record, user)) {
					throw new BadRequestException("only_initiator_can_delete_record");
				}

				if (record.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT]) {
					throw new BadRequestException("only_draft_record_can_be_deleted");
				}

				await this.recordRepository.deleteDraftRecord(
					id,
					record.content?.find((c) => c.isCurrent)?.id,
					qr.manager,
				);
				this.emitAuditEntries([
					{
						action: EAuditAction.DELETE,
						modelName: this.recordRepository.getModelName(),
						modelId: id,
						userId: user?.id,
						user: {
							id: user?.id,
							email: user?.email,
							name: user?.name,
							position: user?.employee?.position?.name,
							employeePositionId: user?.employee?.position?.employeePositionId,
							userType: user?.userType,
							phone: user?.phoneNumber,
						},
						oldPayload: record,
					},
				]);
			},
		);
	}

	async getMyNonSmartOfficeRecords(
		query: QueryParamsDto<Record>,
		user: TCurrentUser,
	): Promise<any> {
		return await this.recordRepository.getMyNonSmartOfficeRecords(user, query);
	}

	async getNonSmartOfficeRecords(
		query: QueryParamsDto<Record>,
		recordQuery: DraftNonSmartRecordQueryParamsDto,
		user: TCurrentUser,
	): Promise<any> {
		return await this.recordRepository.getNonSmartOfficeRecords(
			user,
			query,
			recordQuery,
		);
	}

	async startAssignment(recordId: string, user: TCurrentUser) {
		return this.nonSmartRecordAssignmentService.startAssignment(recordId, user);
	}

	async approveRecordUpload(
		payload: UploadRRecordStatusDto,
		user: TCurrentUser,
	) {
		return this.transactionService.executeInTransaction(async (qr) => {
			return await this.recordRepository.uploadStatus(
				payload,
				user,
				qr.manager,
			);
		});
	}

	async makeRecordSecured(
		recordId: string,
		secure: boolean,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const record = await this.recordRepository.getRecordForSecuring(
					queryRunner.manager,
					recordId,
					user,
				);

				if (record.isSecured && secure) {
					throw new BadRequestException("record_is_already_secured");
				}

				if (!record.isSecured && !secure) {
					throw new BadRequestException("record_is_already_unsecured");
				}

				if (
					record.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT] &&
					record.statusKey !== RecordStatusLabel[ERecordStatus.ADJUSTMENT] &&
					record.statusKey !== RecordStatusLabel[ERecordStatus.RETURNED] &&
					record.statusKey !== RecordStatusLabel[ERecordStatus.TEAM_REJECTED]
				) {
					throw new BadRequestException(
						"record_must_be_in_DRAFT_or_ADJUSTMENT_status",
					);
				}

				await this.recordRepository.updateRecordSecured(
					queryRunner.manager,
					recordId,
					secure,
				);
			},
		);
	}

	async makeRecordUrgent(
		recordId: string,
		urgent: boolean,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const record = await this.recordRepository.getRecordForSecuring(
					queryRunner.manager,
					recordId,
					user,
				);

				if (record.isUrgent && urgent) {
					throw new BadRequestException("record_is_already_urgent");
				}

				if (!record.isUrgent && !urgent) {
					throw new BadRequestException("record_is_already_non_urgent");
				}

				if (
					record.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT] &&
					record.statusKey !== RecordStatusLabel[ERecordStatus.ADJUSTMENT] &&
					record.statusKey !== RecordStatusLabel[ERecordStatus.RETURNED]
				) {
					throw new BadRequestException("record_must_be_in_DISPATCHED_status");
				}

				await this.recordRepository.updateRecordUrgent(
					queryRunner.manager,
					recordId,
					urgent,
				);
			},
		);
	}

	async makeRecordLocked(
		recordId: string,
		locked: boolean,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const record = await this.recordRepository.getRecordForLocking(
					queryRunner.manager,
					recordId,
					user,
				);

				if (record.isLocked && locked) {
					throw new BadRequestException("record_is_already_locked");
				}

				if (!record.isLocked && !locked) {
					throw new BadRequestException("record_is_already_unlocked");
				}

				// if (
				// 	record.statusKey !== RecordStatusLabel[ERecordStatus.APPROVED] &&
				// 	record.statusKey !== RecordStatusLabel[ERecordStatus.DISPATCHED]
				// ) {
				// 	throw new BadRequestException("record_must_be_in_DISPATCHED_status");
				// }

				await this.recordRepository.updateRecordLocked(
					queryRunner.manager,
					recordId,
					locked,
				);
			},
		);
	}

	async getRecordPdf(recordId: string, user: TCurrentUser): Promise<any> {
		const record = await this.recordRepository.getRecordICanSee(recordId, user);

		if (!record.fileInfo)
			throw new BadRequestException("record_pdf_not_generated");

		if (!record.isFinalLookGenerated) {
			throw new BadRequestException("record_final_look_not_yet_generated");
		}

		if (
			user.permissions.find(
				(p) => p.key === EPermissionKey.CAN_DISPATCH_RECORDS,
			) &&
			record.content?.[0]?.isSecured
		) {
			return {
				preferredLanguage: record.preferredLanguage,
				submittedDate: record.submittedDate,
				amharicSubmittedDate: record.amharicSubmittedDate,
				isSecuredRecord: true,
			};
		}
		const presignedUrl = await this.fileCrudService.getDownloadPresigned(
			record.fileInfo,
		);

		return {
			fileInfo: record.fileInfo,
			presigned: presignedUrl.presigned,
			itemId: record.id,
		};
	}

	async submitRecord(payload: {
		recordId: string;
		user: TCurrentUser;
		signatureId?: string;
		stampId?: string;
		forwardToPositionId?: string;
		manager?: EntityManager;
		isFromTeam?: boolean;
		isFromDirectRecordAdjustment?: boolean;
	}) {
		const { manager, ...rest } = payload;

		if (manager) {
			return await this.processSubmission({
				...rest,
				manager,
				initiatorSignatureId: payload.signatureId,
				initiatorStampId: payload.stampId,
				sendToRO: false,
				isFromDirectRecordAdjustment: payload.isFromDirectRecordAdjustment,
			});
		}
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				// TODO: I think it is not necessary
				return await this.processSubmission({
					...rest,
					manager: queryRunner.manager,
					initiatorSignatureId: payload.signatureId,
					initiatorStampId: payload.stampId,
					sendToRO: payload.forwardToPositionId
						? false
						: !payload.user.employee?.position?.parentPositionId,
					isFromDirectRecordAdjustment: payload.isFromDirectRecordAdjustment,
				});
			},
		);
	}

	async directSubmitRecord(payload: {
		recordId: string;
		user: TCurrentUser;
		signatureId?: string;
		isFromTeam?: boolean;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const { ...rest } = payload;
			const unitConfiguration =
				await this.recordRepository.findUnitConfigurationByUnitId(
					payload.user.employee.unitId,
					qr.manager,
				);
			if (unitConfiguration.waitAllCollaboratorsBeforeAction) {
				throw new BadRequestException("You can't direct submit this record");
			}
			return await this.processDirectSubmission({
				...rest,
				manager: qr.manager,
				initiatorSignatureId: payload.signatureId,
				sendToRO: false,
			});
		});
	}

	async submitAndSendToRO(payload: {
		recordId: string;
		sendToRODto: SendToRoDto;
		user: TCurrentUser;
		isFromTeam?: boolean;
		manager?: EntityManager;
	}) {
		const run = async (manager: EntityManager) => {
			const update: {
				recordPrefixId: string;
				isWithTeamSignature?: boolean;
			} = {
				recordPrefixId: payload.sendToRODto.recordPrefixId,
			};
			if (payload.sendToRODto.isWithTeamSignature !== undefined) {
				update.isWithTeamSignature = payload.sendToRODto.isWithTeamSignature;
			}
			await this.recordRepository.updateWithManager(
				payload.recordId,
				update,
				manager,
			);
			return await this.processSubmission({
				...payload,
				manager,
				sendToRO: true,
				sendToRoDto: payload.sendToRODto,
			});
		};

		if (payload.manager) {
			return await run(payload.manager);
		}
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => run(queryRunner.manager),
		);
	}

	async createAndSubmit(payload: {
		createDto: CreateRecordDto;
		submitDto: SubmitTeamRecordDto;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.create(
				payload.createDto,
				payload.user,
				qr.manager,
			);
			await this.submitRecord({
				recordId: record.id,
				user: payload.user,
				signatureId: payload.submitDto?.signatureId,
				stampId: payload.submitDto?.stampId,
				forwardToPositionId: payload.submitDto?.forwardToPositionId,
				manager: qr.manager,
			});
			return record;
		});
	}

	async createAndSendToRO(payload: {
		createDto: CreateRecordDto;
		submitDto: SendToRoDto;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.create(
				payload.createDto,
				payload.user,
				qr.manager,
			);
			await this.submitAndSendToRO({
				recordId: record.id,
				sendToRODto: payload.submitDto,
				user: payload.user,
				manager: qr.manager,
			});
			return record;
		});
	}

	async updateAndSubmit(payload: {
		id: string;
		updateDto: CreateRecordDto;
		submitDto: SubmitTeamRecordDto;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.update(
				payload.id,
				payload.updateDto,
				payload.user,
				qr.manager,
			);
			await this.submitRecord({
				recordId: payload.id,
				user: payload.user,
				signatureId: payload.submitDto?.signatureId,
				stampId: payload.submitDto?.stampId,
				forwardToPositionId: payload.submitDto?.forwardToPositionId,
				manager: qr.manager,
			});
			return record;
		});
	}

	async updateAndSendToRO(payload: {
		id: string;
		updateDto: CreateRecordDto;
		submitDto: SendToRoDto;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.update(
				payload.id,
				payload.updateDto,
				payload.user,
				qr.manager,
			);
			await this.submitAndSendToRO({
				recordId: payload.id,
				sendToRODto: payload.submitDto,
				user: payload.user,
				manager: qr.manager,
			});
			return record;
		});
	}

	async createAndDirectDispatch(payload: {
		createDto: CreateRecordDto;
		signatureId: string;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.create(
				payload.createDto,
				payload.user,
				qr.manager,
			);

			if (record.initiationType === ERecordInitiation.TEAM) {
				await this.submitRecord({
					recordId: record.id,
					signatureId: payload.signatureId,
					user: payload.user,
					manager: qr.manager,
				});
			} else {
				await this.outgoingWorkflowService._directDispatch(
					{ recordId: record.id, signatureId: payload.signatureId },
					payload.user,
					qr.manager,
				);
			}
			return record;
		});
	}

	async updateAndDirectDispatch(payload: {
		id: string;
		updateDto: CreateRecordDto;
		signatureId: string;
		user: TCurrentUser;
	}) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.update(
				payload.id,
				payload.updateDto,
				payload.user,
				qr.manager,
			);

			if (record.initiationType === ERecordInitiation.TEAM) {
				await this.submitRecord({
					recordId: record.id,
					signatureId: payload.signatureId,
					user: payload.user,
					manager: qr.manager,
					isFromDirectRecordAdjustment:
						record.statusKey === RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
				});
			} else {
				await this.outgoingWorkflowService._directDispatch(
					{ recordId: payload.id, signatureId: payload.signatureId },
					payload.user,
					qr.manager,
				);
			}
			return record;
		});
	}

	private async processSubmission(
		payload: ExportSubmissionType,
		allowApproved = false,
	): Promise<boolean> {
		const {
			recordId,
			user,
			isFromTeam,
			manager,
			sendToRO,
			sendToRoDto,
			initiatorSignatureId,
			initiatorStampId,
			isFromDirectRecordAdjustment,
			forwardToPositionId,
		} = payload;

		const record = await this.recordRepository.getDraftRecord(
			recordId,
			true,
			manager,
			false,
			allowApproved,
		);

		const isForTeamWithOwnTeeter =
			record.initiationType === ERecordInitiation.TEAM &&
			!isFromTeam &&
			sendToRO;

		const delegator = user.employee.delegatedPositions.find(
			(delegatedPosition) => delegatedPosition.id === user.employee.position.id,
		);

		await this.recordRepository.auditRecordSubmission(
			recordId,
			manager,
			isForTeamWithOwnTeeter
				? {
						approverSignatureId: sendToRoDto.signatureId,
						approverStampId: sendToRoDto.stampId,
						comment: sendToRoDto.comment,
						delegatorEmployeePositionId:
							user.employee.position.employeePositionId,
						employeePositionId: user.employee.position.employeePositionId,
						positionId: user.employee.position.id,
						positionName: user.employee.position.name,
						isDelegate: !!delegator,
					}
				: undefined,
		);

		await this.validateRecordForSubmission(record, user, isFromTeam, manager);

		// the initiator of a team record submitting (not yet in team review)
		const isInitialTeamSubmission =
			record.initiationType === ERecordInitiation.TEAM &&
			!isFromTeam &&
			record.statusKey !== RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE];

		if (isInitialTeamSubmission) {
			return await this.submitRecordForTeamReview(
				user,
				manager,
				record,
				initiatorSignatureId,
				isFromDirectRecordAdjustment,
			);
		}

		let isPdfGenerated = false;
		const sendRecordToROByInitiator = sendToRO && !isFromTeam;

		if (sendRecordToROByInitiator) {
			await this.processSendToRO(manager, record, sendToRoDto, user);

			isPdfGenerated = true;
		} else {
			await this.submitRecordToParent(
				manager,
				recordId,
				user,
				record,
				forwardToPositionId,
				initiatorSignatureId,
				initiatorStampId,
			);
		}
		if (!isPdfGenerated) {
			await this.generatePdfOnSubmission(isFromTeam, record, manager);
		}
		return true;
	}

	private async processDirectSubmission(
		payload: ExportSubmissionType,
	): Promise<boolean> {
		const { recordId, user, isFromTeam, manager, sendToRO, sendToRoDto } =
			payload;

		const record = await this.recordRepository.getDraftRecord(
			recordId,
			true,
			manager,
		);

		await this.validateRecordForSubmission(record, user, isFromTeam, manager);

		let isPdfGenerated = false;

		if (sendToRO) {
			await this.processSendToRO(manager, record, sendToRoDto, user);

			isPdfGenerated = true;
		} else {
			await this.submitRecordToParent(manager, recordId, user, record);
		}
		if (!isPdfGenerated) {
			await this.generatePdfOnSubmission(isFromTeam, record, manager);
		}
		return true;
	}

	private async generatePdfOnSubmission(
		isFromTeam: boolean,
		record: Record,
		manager: EntityManager,
	) {
		const generationPoint = isFromTeam
			? ERecordGenerationPoint.WITH_TEAM_SIGNATURE
			: ERecordGenerationPoint.WITH_INITIATOR_SIGNATURE;

		await this.recordRepository.flagRecordGenerationStart(record.id, manager);

		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: record.id,
			key: generationPoint,
		});
	}

	private async submitRecordToParent(
		manager: EntityManager,
		recordId: string,
		user: TCurrentUser,
		record: Record,
		forwardToPositionId?: string,
		signatureId?: string,
		stampId?: string,
	) {
		const recordForNotification =
			await this.outgoingInstanceRepository.getNotificationForWorkflow(
				manager,
				recordId,
			);
		await this.validateSkipOneLevelForSubmission(record, manager);

		const { positionId: initiatorPositionId } =
			await this.outgoingInstanceRepository.resolveInitiatorPositionForRecord(
				manager,
				record,
			);

		const { skippedPositionId } =
			await this.outgoingWorkflowService.startWorkflow(manager, user, {
				recordId: record.id,
				subject: record.content?.find((c) => c.isCurrent)?.subject,
				forwardToPositionId,
			});

		const targetPositionId =
			forwardToPositionId ?? skippedPositionId ?? initiatorPositionId;

		const forwardTo = await this.outgoingInstanceRepository.getParentPosition(
			manager,
			targetPositionId,
		);

		if (!forwardTo) {
			throw new BadRequestException("forward_position_not_found");
		}

		if (
			record.recordTypeKey === ERecordType.BANK &&
			user.employee.position.positionType.key ===
				EPositionTypeKey.FINANCE_EXECUTIVE
		) {
			const currentContent = record.content?.find((c) => c.isCurrent);
			if (currentContent) {
				await this.recordRepository.attachBankRecordStampAndSignature(
					manager,
					currentContent.id,
					currentContent.version,
					stampId,
					signatureId,
				);
			}
		}

		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.FORWARD_RECORD_TO_PARENT_POSITION,
			user.employee.unitId,
			{ ...recordForNotification, forwarder: user, forwardTo },
		);
	}

	private async processSendToRO(
		manager: EntityManager,
		record: Record,
		sendToRoDto: SendToRoDto,
		user: TCurrentUser,
	) {
		await this.outgoingWorkflowService.createInstance(manager, {
			currentPositionId: null,
			recordId: record.id,
		});
		await this.outgoingWorkflowService.sendToROFromParent(
			manager,
			record.id,
			sendToRoDto,
			user,
		);
	}

	private async submitRecordForTeamReview(
		user: TCurrentUser,
		manager: EntityManager,
		record: Record,
		initiatorSignatureId: string,
		isFromDirectRecordAdjustment?: boolean,
	): Promise<boolean> {
		await this.recordTeamSubmissionService.submitRecordForTeamReview(
			user,
			manager,
			record.id,
			initiatorSignatureId,
			isFromDirectRecordAdjustment,
		);
		return true;
	}

	private async notifyCollaborators(record: Record, manager: EntityManager) {
		const collabEmpPositionIds = record.collaborators.map(
			(x) => x.employeePositionId,
		);

		const msg = this.createCollaboratorNotification(
			record.content?.find((c) => c.isCurrent)?.subject,
		);
		await this.notificationService.sendNotification(
			collabEmpPositionIds.map((empPositionId) => ({
				appKey: "SmartOffice:IAM",
				channel: ENotificationChannel.IN_APP,
				subject: msg,
				content: msg,
				employeePositionId: empPositionId,
				itemId: record.id,
				itemType: "Record",
				metadata: {
					recordType: record?.recordTypeKey,
					route: "Outgoing",
				},
			})),
			manager,
		);
	}

	private createCollaboratorNotification(recordSubject: string) {
		return {
			am: `ጉዳዪ ${recordSubject} የሆነ አዲስ በቡድን የሚወጣ ደብዳቤ ደርስዎታል። እባኮትን ይመልከቱ።`,
			en: `A new Team Record has been submitted to the team regarding the record: ${recordSubject}`,
		};
	}

	async getRecordMetadataForVerification(recordId: string): Promise<any> {
		return await this.recordRepository.getRecordMetadataForVerification(
			recordId,
		);
	}

	async patchRecordLayoutOverrides(
		recordId: string,
		dto: PatchRecordLayoutOverridesDto,
	) {
		const record = await this.recordRepository.getRecordLayoutContext(recordId);

		if (record.isFinalLookGenerated) {
			throw new ConflictException("record_layout_locked");
		}

		const patched = patchLayoutOverrides(
			record.layoutOverrides,
			dto.layoutOverrides,
		);

		await this.recordRepository.updateLayoutOverrides(recordId, patched);

		return {
			layoutOverrides: patched,
		};
	}

	async getUnitLayoutEffective(unitId: string) {
		const unitPayload = await this.resolveUnitTemplateSettingsForRecord(unitId);
		const metadata = getEffectiveLayoutMetadata({
			unitSettings: unitPayload.setting,
			resourceIdsByCode: unitPayload.resourceIdsByCode,
			layoutOverrides: null,
		});

		const layoutCodes = [
			...metadata.inherited,
			...metadata.overridden,
		] as string[];

		return {
			...metadata,
			unitSettings: Object.fromEntries(
				layoutCodes.map((code) => [code, unitPayload.setting[code]]),
			),
			layoutOverrides: null,
			frozen: false,
		};
	}

	async getEffectiveRecordLayoutOverrides(recordId: string) {
		const record = await this.recordRepository.getRecordLayoutContext(recordId);
		const unitPayload = await this.resolveUnitTemplateSettingsForRecord(
			record.unitId,
		);

		if (record.layoutSnapshot) {
			return {
				inherited: [],
				overridden: Object.keys(record.layoutSnapshot.setting ?? {}).filter(
					(code) => record.layoutOverrides?.[code] != null,
				),
				effective: record.layoutSnapshot,
				layoutOverrides: record.layoutOverrides ?? null,
				frozen: true,
			};
		}

		const metadata = getEffectiveLayoutMetadata({
			unitSettings: unitPayload.setting,
			resourceIdsByCode: unitPayload.resourceIdsByCode,
			layoutOverrides: record.layoutOverrides,
		});

		const layoutCodes = [
			...metadata.inherited,
			...metadata.overridden,
		] as string[];

		return {
			...metadata,
			unitSettings: Object.fromEntries(
				layoutCodes.map((code) => [code, unitPayload.setting[code]]),
			),
			layoutOverrides: record.layoutOverrides ?? null,
			frozen: false,
		};
	}

	private async resolveUnitTemplateSettingsForRecord(unitId: string) {
		const template = await loadTemplateByCode(
			this.dataSource,
			DEFAULT_LETTER_TEMPLATE_CODE,
		);
		if (!template) {
			throw new NotFoundException("template_not_found");
		}
		return buildUnitTemplateSettingsPayload(
			getTemplateSettings(template),
			unitId,
		);
	}

	private async freezeRecordLayoutSnapshot(recordId: string) {
		const record = await this.recordRepository.getRecordLayoutContext(recordId);
		const unitPayload = await this.resolveUnitTemplateSettingsForRecord(
			record.unitId,
		);
		const snapshot = buildLayoutSnapshot({
			unitSettings: unitPayload.setting,
			resourceIdsByCode: unitPayload.resourceIdsByCode,
			layoutOverrides: record.layoutOverrides,
		});
		await this.recordRepository.updateLayoutSnapshot(recordId, snapshot);
		return snapshot;
	}

	async generateAndUploadRecordPdf(
		// manager: EntityManager,
		key: ERecordGenerationPoint,
		recordId: string,
		frontendBaseUrl?: string | null,
	): Promise<{
		status: boolean;
		buffer?: Uint8Array<ArrayBufferLike>;
		error?: any;
	}> {
		const resp = await this.utilService.generateRecordPdf(
			recordId,
			frontendBaseUrl,
		);

		if (!resp.status) {
			return { status: false, error: resp.error };
		}

		const buffer = resp.buffer;

		const bucket: EMinioBucket = this.getBucketForRecordGeneration(key);

		const fileInfo = await this.fileCrudService.uploadBuffer(
			`${process.env.MINIO_BUCKET}`,
			`${bucket}`,
			buffer as any,
			recordId,
			{
				contentType: EBase64Type.PDF,
			},
		);

		await this.freezeRecordLayoutSnapshot(recordId);

		await this.recordRepository.updateFileInfo({
			recordId: recordId,
			minioFileInfo: fileInfo,
		});

		const hasSeal = !!(
			resp.record?.attachmentSeal || resp.record?.content?.seal
		);
		const hasSignatures =
			resp.record?.unit?.attachSignatureOnAttachment &&
			resp.record.collaboratorSignatures.length > 0;
		const hasAttachments = !!resp.record?.content?.attachments?.length;

		if ((hasSeal || hasSignatures) && hasAttachments) {
			await this.attachSeaLToAttachmentsAndUpload(resp);
		}

		return { status: true, buffer };
	}

	async testSealing(
		// manager: EntityManager,
		key: ERecordGenerationPoint,
		recordId: string,
		frontendBaseUrl?: string | null,
	): Promise<{
		status: boolean;
		buffer?: Uint8Array<ArrayBufferLike>;
		error?: any;
	}> {
		const resp = await this.utilService.generateRecordPdf(
			recordId,
			frontendBaseUrl,
		);

		if (!resp.status) {
			return { status: false, error: resp.error };
		}

		const buffer = resp.buffer;

		const bucket: EMinioBucket = this.getBucketForRecordGeneration(key);

		const fileInfo = await this.fileCrudService.uploadBuffer(
			`${process.env.MINIO_BUCKET}`,
			`${bucket}`,
			buffer as any,
			recordId,
			{
				contentType: EBase64Type.PDF,
			},
		);

		await this.recordRepository.updateFileInfo({
			recordId: recordId,
			minioFileInfo: fileInfo,
		});

		const hasSeal = !!(
			resp.record?.attachmentSeal || resp.record?.content?.seal
		);
		const hasAttachments = !!resp.record?.content?.attachments?.length;

		if (hasSeal && hasAttachments) {
			await this.attachSeaLToAttachmentsAndUpload(resp);
		}

		return { status: true, buffer };
	}

	private getBucketForRecordGeneration(key: ERecordGenerationPoint) {
		let bucket: EMinioBucket;

		switch (key) {
			case ERecordGenerationPoint.WITH_INITIATOR_SIGNATURE:
			case ERecordGenerationPoint.WITH_TEAM_SIGNATURE:
				bucket = EMinioBucket.SUBMITTED_RECORDS;
				break;
			case ERecordGenerationPoint.WITH_SEAL:
				bucket = EMinioBucket.SEALED_RECORDS;
				break;
			case ERecordGenerationPoint.WITH_SIGNATURE_AND_STAMP:
				bucket = EMinioBucket.SIGNED_RECORDS;
				break;
			case ERecordGenerationPoint.REGENERATE:
				bucket = EMinioBucket.REGENERATED_RECORDS;
				break;
			default:
				bucket = EMinioBucket.OTHERS;
				break;
		}
		return bucket;
	}

	private async attachSeaLToAttachmentsAndUpload(resp: {
		status: boolean;
		buffer: Buffer;
		error?: any;
		record?: TRecordTemplateType;
	}) {
		const rec = resp.record;
		const unitConfiguration =
			await this.recordRepository.findUnitConfigurationWithAllFields(
				rec.unitId,
			);
		console.log("unitConfiguration", unitConfiguration);

		const attachmentFileInfos = rec.content.attachments;
		const collaboratorSignatures =
			unitConfiguration?.attachSignatureOnAttachment
				? rec.collaboratorSignatures
				: [];
		console.log("collaboratorSignatures", collaboratorSignatures);
		const sealed = await sealMultipleMinioPdfsInWorker({
			minioConfig: minioConfig,
			pdfFileInfos: attachmentFileInfos,
			sealFileInfo: rec.attachmentSeal || rec.content.seal,
			collaboratorSignatures,
		});

		if (!sealed) {
			throw new BadRequestException("record_pdf_sealing_failed");
		}

		if (!sealed.length) {
			Logger.warn(
				"No attachments to seal, skipping sealing process",
				"RecordService",
			);
			return;
		}

		for (const sealedPdf of sealed) {
			await this.recordRepository.updateAttachmentFileInfo({
				id: sealedPdf.id,
				minioFileInfo: sealedPdf.fileInfo,
			});
		}
	}

	async revertFromTeamSignatureToDraft(
		recordId: string,
		manager: EntityManager,
	) {
		await Promise.all([
			this.recordCollaboratorRepository.storeCollabHistory(manager, recordId),
			this.recordRepository.returnToDraftByTeam(recordId, manager),
		]);
	}

	private async validateActiveHeaderAndFooter(unitId: string) {
		const { footerExists, headerExists } =
			await this.recordElementRepository.activeHeaderAndFooterExists(unitId);

		if (!footerExists || !headerExists) {
			throw new BadRequestException("record_header_and_footer_must_be_active");
		}
	}

	async myRecords(
		query: QueryParamsDto<Record>,
		user: TCurrentUser,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findMyRecords(
			user,
			query,
			recordQuery,
		);
		// return await this.recordRepository.myRecords(
		// 	user.employee.position.employeePositionId,
		// 	query,
		// 	recordQuery,
		// );
	}

	async getSmartRecordsByUnit(unitId: string, query: QueryParamsDto<Record>) {
		return this.findRecordRepository.findSmartRecordsByUnit(unitId, query);
	}

	async getNonSmartRecordsByUnit(
		unitId: string,
		query: QueryParamsDto<Record>,
	) {
		return this.findRecordRepository.findNonSmartRecordsByUnit(unitId, query);
	}

	async myParentRecords(
		query: QueryParamsDto<Record>,
		user: TCurrentUser,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findMyParentRecords(
			user.employee.position.parentPositionId,
			query,
			recordQuery,
		);
		// return await this.recordRepository.myRecords(
		// 	user.employee.position.employeePositionId,
		// 	query,
		// 	recordQuery,
		// );
	}

	async validateRecordForSubmission(
		record: Record,
		user: TCurrentUser,
		isFromTeam: boolean,
		manager: EntityManager,
	) {
		if (!canUserActAsRecordInitiator(record, user) && !isFromTeam) {
			throw new BadRequestException("must_be_submitted_by_the_initiator");
		}

		const currentContent = record.content?.find((c) => c.isCurrent);
		if (
			record.recordTypeKey === ERecordType.INTERNAL &&
			!currentContent?.isForAll &&
			!currentContent?.receiverEmployees.length &&
			!currentContent?.receiverPositions.length
		) {
			throw new BadRequestException("receiver_not_found");
		}

		const initiationType = record.initiationType;

		if (initiationType === ERecordInitiation.TEAM) {
			if (!record.collaborators?.length) {
				throw new BadRequestException(
					"team_record_cannot_be_submitted_without_collaborators.",
				);
			}
		}

		// if (!record.content?.find((c) => c.isCurrent)?.sincerelyText) {
		//     throw new BadRequestException('missing_record_contents.');
		// }

		// await this.validateActiveHeaderAndFooter(unitId);

		await this.validateSkipOneLevelForSubmission(record, manager);
	}

	private async validateSkipOneLevelForSubmission(
		record: Record,
		manager: EntityManager,
	) {
		const persisted = await manager.getRepository(Record).findOne({
			where: { id: record.id },
			select: {
				skipOneLevel: true,
				initiatorPositionId: true,
				unitId: true,
			},
		});

		if (!persisted) {
			throw new BadRequestException("record_not_found");
		}

		await this.outgoingInstanceRepository.assertSkipOneLevelAllowed(
			recordRequestsSkipOneLevel(persisted.skipOneLevel),
			persisted.initiatorPositionId,
			persisted.unitId,
		);
	}

	private async applySkipOneLevelForPersist(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		draftRecord?: Record,
	): Promise<void> {
		const skipOneLevel = draftRecord
			? resolveSkipOneLevelOnUpdate(
					itemData.skipOneLevel,
					draftRecord.skipOneLevel,
				)
			: normalizeSkipOneLevel(itemData.skipOneLevel);

		itemData.skipOneLevel = skipOneLevel;

		const initiatorPositionId =
			draftRecord?.initiatorPositionId ??
			(itemData.initiatedAs === ERecordInitiatorRole.POSITION
				? user.employee.position.id
				: undefined);

		await this.outgoingInstanceRepository.assertSkipOneLevelAllowed(
			skipOneLevel,
			initiatorPositionId,
			itemData.unitId ?? user.employee.unitId,
		);
	}

	private async submitBasedOnRecordType(record: Record, user: TCurrentUser) {
		switch (record.recordTypeKey) {
			case ERecordType.BRANCH:
				console.log("Branch record submission logic here");
				// return this.submitDraftRecord(record, user);
				break;
			case ERecordType.EXTERNAL:
				console.log("External record submission logic here");
				// return this.submitForReview(record, user);
				break;
			case ERecordType.INTERNAL:
				console.log("Internal record submission logic here");
				// return this.submitForApproval(record, user);
				break;
			case ERecordType.INTERNAL_MEMO:
				console.log("Internal memo record submission logic here");
				break;
			// return this.submitForApproval(record, user);
			default:
				throw new BadRequestException("invalid_record_type_for_submission");
		}
	}

	async findMigratedRecords(
		unitId: string,
		queryDto: QueryParamsDto<Record>,
		recordQuery: RecordQueryParamsDto,
	): Promise<any> {
		return await this.findRecordRepository.findMigratedRecords(
			unitId,
			queryDto,
			recordQuery,
		);
	}

	async setHasSeen(
		id: string,
		isForYourReference: boolean,
		user: TCurrentUser,
	) {
		const record = await this.recordRepository.findRecordWithCC(id);

		let ccToUpdate = record.content
			.flatMap((content) => content.ccs)
			.find((cc) => {
				Logger.log(cc, "cc");
				Logger.log(
					user.employee.position.employeePositionId,
					"user.employee.position.employeePositionId",
				);
				return (
					cc.employeePositionId === user.employee.position.employeePositionId &&
					cc.isForYourReference === isForYourReference
				);
			});

		Logger.log(ccToUpdate, "1ccToUpdate");

		if (!ccToUpdate) {
			ccToUpdate = record.content
				.flatMap((content) => content.ccs)
				.find((cc) => {
					Logger.log(cc, "cc");
					Logger.log(user.employee.position.id, "user.employee.position.id");
					return (
						!cc.employeePositionId &&
						cc.positionId === user.employee.position.id &&
						cc.isForYourReference === isForYourReference
					);
				});

			Logger.log(ccToUpdate, "3ccToUpdate");
		}
		Logger.log(ccToUpdate, "2ccToUpdate");

		if (!ccToUpdate?.hasSeen) {
			Logger.log(ccToUpdate, "4ccToUpdate");
			await this.recordRepository.updateRecordCC(ccToUpdate.id, {
				hasSeen: true,
				seenAt: new Date(),
				seenByEmployeePositionId: user.employee.position.employeePositionId,
			});
		}
		Logger.log(ccToUpdate, "3ccToUpdate");
	}
}
