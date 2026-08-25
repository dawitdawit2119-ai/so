import { Record } from "@/so/entities/record/record/record.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERequestFormType } from "@/so/utils/enums/statuses/request-form.enum";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Put,
	Query,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import {
	FormProcessingQueryDto,
	RecordPaginationQuery,
} from "src/module/record/dtos/record-query.dto";
import {
	CreateRequestRecordDto,
	CreateWorkflowDefinitionDto,
	FillRequestFormBudgetDto,
	FormProcessingListResponseDto,
	ProduceSummaryDto,
	SeedDefaultWorkflowDefinitionDto,
	UpdateBundleLinksDto,
	UpdateRequestRecordDto,
	UpdateWorkflowDefinitionDto,
} from "../dtos/workflow-definition.dto";
import { WorkflowDefinitionService } from "../services/workflow-definition.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller("request-form-workflows")
@ApiTags("Request Form Workflows")
@ApiBearerAuth()
export class WorkflowDefinitionController {
	constructor(
		private readonly workflowDefinitionService: WorkflowDefinitionService,
	) {}

	@Get()
	async list(@CurrentUser() user: TCurrentUser) {
		return this.workflowDefinitionService.listForCurrentUnit(user);
	}

	@Get("catalog")
	@ApiOperation({
		summary:
			"List supported request-form types with their configured submission modes and workflow step actions",
	})
	getCatalog(@CurrentUser() user: TCurrentUser) {
		return this.workflowDefinitionService.getCatalog(user);
	}

	@Get("form-processing")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	@ApiOkResponse({ type: FormProcessingListResponseDto })
	@ApiOperation({
		summary: "Form Processing list (attachment-only request forms)",
		description:
			"Unified Form Processing tab for attachment_only workflows. " +
			"scope=sent → records I initiated (includes workflowActions for current/next step and available actions). " +
			"scope=to_approve → pending approvals (same shape as GET /outgoing-instances/my-workflows). " +
			"scope=completed → my approval history (same shape as GET /outgoing-histories/my-record-approvals/v2). " +
			"Filter queues with stepActions (e.g. stamp_checked, fill_budget, stamp_approved, process_payment). " +
			"For completed, filter with action (approve/reject/...). " +
			"For scope=to_approve and scope=sent, items include workflowActions and, for parallel memo bundles, " +
			"documentWorkflowActions (per-document sign/approve/fill_budget). Mixed groups expose shared " +
			"reject/send_back on workflowActions.availableActions; advance each document via one go-to-next approve. " +
			"Response also includes possibleStepActions, configuredStepActions, possibleHistoryActions. " +
			"Always forces attachmentOnlyMode=only; letter tabs auto-exclude these forms.",
	})
	async listFormProcessing(
		@QueryParams() query: QueryParamsDto<Record | OutgoingInstance>,
		@Query() formQuery: FormProcessingQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.listFormProcessing(
			user,
			query,
			formQuery,
		);
	}

	@Get("by-type/:requestTypeKey")
	async getGlobalByRequestType(
		@Param("requestTypeKey") requestTypeKey: ERequestFormType,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.getGlobalByRequestType(
			requestTypeKey,
			user,
		);
	}

	@Post()
	@ActivityAudit({
		objectType: "WorkflowDefinition",
		eventType: "workflow_definition.created",
	})
	async create(
		@Body() body: CreateWorkflowDefinitionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.create(body, user);
	}

	@Post("seed-default")
	@ActivityAudit({
		objectType: "WorkflowDefinition",
		eventType: "workflow_definition.default_seeded",
	})
	async seedDefault(
		@Body() body: SeedDefaultWorkflowDefinitionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.seedDefault(body, user);
	}

	@Post(":workflowDefinitionId/reject-active-workflows")
	@ApiOperation({
		summary: "Reject all active records using a workflow definition",
		description:
			"Administrative action used before editing a definition. Rejects every active/waiting document workflow and finishes its active outgoing instances.",
	})
	async rejectActiveWorkflows(
		@Param("workflowDefinitionId") workflowDefinitionId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.rejectActiveWorkflowsForDefinition(
			workflowDefinitionId,
			user,
		);
	}

	@Post("submit")
	@ApiOperation({
		summary: "Submit a new request-form record",
		description:
			"Creates/starts a request-form workflow. Does not edit already-submitted forms — use PUT/PATCH submit/:id for adjustment resubmit.",
	})
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.request_submitted",
	})
	async submitRequestRecord(
		@Body() body: CreateRequestRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.submitRequestRecord(body, user);
	}

	@Put("submit/:id")
	@Patch("submit/:id")
	@ApiOperation({
		summary: "Edit and resubmit a request form returned for adjustment",
		description:
			"Allowed when the record is REQUEST_FORM and status is Adjustment or Returned. " +
			"Initiator only. Replaces DMS links, clears prior form stamps, re-applies Prepared By, and restarts the workflow.",
	})
	@ApiParam({ name: "id", format: "uuid", description: "Record id" })
	@ApiOkResponse({
		schema: {
			type: "object",
			properties: { recordId: { type: "string", format: "uuid" } },
		},
	})
	async updateAndResubmitRequestRecord(
		@Param("id") id: string,
		@Body() body: UpdateRequestRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.updateAndResubmitRequestRecord(
			id,
			body,
			user,
		);
	}

	@Post("produce-summary")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.summary_produced",
	})
	async produceSummary(
		@Body() body: ProduceSummaryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.produceSummary(body, user);
	}

	@Patch("records/:recordId/bundle-links")
	@ApiOperation({
		summary: "Update letter-bundle DMS links before check",
		description:
			"While the workflow is live on a check step, replace attached request/summary docs and optionally override budget filler / contributors. Does not restart the workflow. Use PUT submit/:id only after Adjustment/Returned.",
	})
	@ApiParam({ name: "recordId", format: "uuid" })
	async updateBundleLinks(
		@Param("recordId") recordId: string,
		@Body() body: UpdateBundleLinksDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.updateBundleLinks(
			recordId,
			body,
			user,
		);
	}

	@Post("fill-budget")
	@ActivityAudit({ objectType: "Record", eventType: "record.budget_filled" })
	async fillBudget(
		@Body() body: FillRequestFormBudgetDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.fillBudget(body, user);
	}

	@Get("records/:recordId/effective-workflow")
	async getEffectiveWorkflow(
		@Param("recordId") recordId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.getEffectiveWorkflowForRecord(
			recordId,
			user,
		);
	}

	@Get("records/:recordId/form-overlay")
	async getFormOverlay(
		@Param("recordId") recordId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.getFormOverlay(recordId, user);
	}

	@Post("records/:recordId/retry-dms-handoff")
	@ActivityAudit({
		objectType: "Record",
		eventType: "record.dms_handoff_retried",
		objectId: (req) => req.params?.recordId,
	})
	async retryDmsHandoff(
		@Param("recordId") recordId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.retryDmsHandoff(recordId, user);
	}

	@Get(":workflowDefinitionId")
	async getOne(
		@Param("workflowDefinitionId") workflowDefinitionId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.getOne(workflowDefinitionId, user);
	}

	@Put(":workflowDefinitionId")
	@ActivityAudit({
		objectType: "WorkflowDefinition",
		eventType: "workflow_definition.updated",
	})
	async update(
		@Param("workflowDefinitionId") workflowDefinitionId: string,
		@Body() body: UpdateWorkflowDefinitionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.workflowDefinitionService.update(
			workflowDefinitionId,
			body,
			user,
		);
	}
}
