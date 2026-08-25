import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBadRequestResponse,
	ApiBearerAuth,
	ApiBody,
	ApiCreatedResponse,
	ApiExtraModels,
	ApiForbiddenResponse,
	ApiNotFoundResponse,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ExpectationAmendment } from "@/so/entities/performance/okr/expectation-amendment.entity";
import { ExpectationAmendmentService } from "../services/expectation-amendment.service";
import {
	ExpectationAmendmentRejectDto,
	ExpectationAmendmentRequestDto,
} from "../dtos/request/expectation-amendment.dto";
import {
	ExpectationAmendmentListResponseDto,
	ExpectationAmendmentResponseDto,
} from "../dtos/response/expectation-amendment.dto";

const createPermission = [EPerformancePermissionKey.CREATE_ACHIEVEMENT];
const approvePermission = [EPerformancePermissionKey.APPROVE_ACHIEVEMENT];
const viewPermission = [EPerformancePermissionKey.VIEW_ACHIEVEMENT];

@Controller("expectation-amendments")
@ApiTags("OKR: Expectation Amendments")
@ApiBearerAuth()
@ApiExtraModels(
	ExpectationAmendmentResponseDto,
	ExpectationAmendmentListResponseDto,
	ExpectationAmendmentRequestDto,
	ExpectationAmendmentRejectDto,
)
export class ExpectationAmendmentController {
	constructor(
		private readonly expectationAmendmentService: ExpectationAmendmentService,
	) {}

	@Post()
	@UseGuards(PermissionGuard(createPermission))
	@ApiOperation({
		summary: "Request amendment to reopen a closed leaf expectation",
		description: [
			"Use when an employee needs to post achievements on a **passed** weekly/daily expectation.",
			"",
			"**Does not** create a new expectation for the current month — the approved grant reopens the original leaf.",
			"",
			"Flow:",
			"1. Employee submits this request (status `pending`; expectation.amendmentStatus → `pending`).",
			"2. Direct parent position approves (`POST /:id/approve`) → grant with `expiresAt` (default 7 days); expectation.amendmentStatus → `amended`.",
			"3. Employee posts achievements on the **same** `expectationId` via `POST /achievements` (achievement gets `amendmentId`).",
			"4. Achievement still requires normal parent approval before rollups apply.",
			"",
			"Permission: `can:create:achievement`.",
		].join("\n"),
	})
	@ApiBody({ type: ExpectationAmendmentRequestDto })
	@ApiCreatedResponse({
		type: ExpectationAmendmentResponseDto,
		description: "Pending amendment request created",
	})
	@ApiBadRequestResponse({
		description:
			"Expectation not found, still active, has children, duplicate pending/active grant, or invalid body",
	})
	@ApiForbiddenResponse({
		description: "Missing create-achievement permission",
	})
	async request(
		@Body() body: ExpectationAmendmentRequestDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.expectationAmendmentService.request(body, user);
	}

	@Get("mine")
	@UseGuards(PermissionGuard(viewPermission))
	@ApiPaginationQuery()
	@ApiOperation({
		summary: "List my amendment requests and grants",
		description:
			"Returns amendment rows for the caller's current employee position (pending, approved, rejected, expired). Permission: `can:view:achievement`.",
	})
	@ApiOkResponse({
		type: ExpectationAmendmentListResponseDto,
		description: "Paginated list `{ count, items }`",
	})
	async findMine(
		@QueryParams() query: QueryParamsDto<ExpectationAmendment>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.expectationAmendmentService.findMine(query, user);
	}

	@Get("pending/:planYearId")
	@UseGuards(PermissionGuard(approvePermission))
	@ApiPaginationQuery()
	@ApiOperation({
		summary: "List pending amendment requests for direct reports",
		description:
			"Returns `pending` requests where the submitter's position parent is the caller's current position, scoped to the plan year. Permission: `can:approve:achievement`.",
	})
	@ApiParam({
		name: "planYearId",
		format: "uuid",
		description:
			"Plan year used to scope expectations via goal → major → detail task",
	})
	@ApiOkResponse({
		type: ExpectationAmendmentListResponseDto,
		description: "Paginated list `{ count, items }`",
	})
	async findPending(
		@Param("planYearId") planYearId: string,
		@QueryParams() query: QueryParamsDto<ExpectationAmendment>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.expectationAmendmentService.findPendingForApprover(
			planYearId,
			query,
			user,
		);
	}

	@Get(":id")
	@UseGuards(PermissionGuard(viewPermission))
	@ApiOperation({
		summary: "Get an amendment request by id",
		description: "Permission: `can:view:achievement`.",
	})
	@ApiParam({ name: "id", format: "uuid", description: "Amendment id" })
	@ApiOkResponse({ type: ExpectationAmendmentResponseDto })
	@ApiNotFoundResponse({ description: "Amendment not found" })
	async findOne(@Param() param: IdParamDto) {
		return this.expectationAmendmentService.findOne(param.id);
	}

	@Post(":id/approve")
	@HttpCode(HttpStatus.OK)
	@UseGuards(PermissionGuard(approvePermission))
	@ApiOperation({
		summary: "Approve an amendment request",
		description: [
			"Sets status to `approved`, sets `expiresAt` (end of day, +7 days), and marks the expectation `amendmentStatus = amended`.",
			"Only the direct parent-position holder of the requester may approve.",
			"Permission: `can:approve:achievement`.",
		].join(" "),
	})
	@ApiParam({ name: "id", format: "uuid", description: "Pending amendment id" })
	@ApiOkResponse({
		type: ExpectationAmendmentResponseDto,
		description: "Approved grant with expiresAt",
	})
	@ApiBadRequestResponse({
		description: "Not pending, or no parent approver configured",
	})
	@ApiForbiddenResponse({
		description: "Caller is not the designated parent-position approver",
	})
	async approve(@Param() param: IdParamDto, @CurrentUser() user: TCurrentUser) {
		return this.expectationAmendmentService.approve(param.id, user);
	}

	@Post(":id/reject")
	@HttpCode(HttpStatus.OK)
	@UseGuards(PermissionGuard(approvePermission))
	@ApiOperation({
		summary: "Reject an amendment request",
		description:
			"Sets status to `rejected` without reopening the expectation. Only the direct parent-position holder may reject. Permission: `can:approve:achievement`.",
	})
	@ApiParam({ name: "id", format: "uuid", description: "Pending amendment id" })
	@ApiBody({ type: ExpectationAmendmentRejectDto, required: false })
	@ApiOkResponse({ type: ExpectationAmendmentResponseDto })
	@ApiBadRequestResponse({ description: "Amendment is not pending" })
	@ApiForbiddenResponse({
		description: "Caller is not the designated parent-position approver",
	})
	async reject(
		@Param() param: IdParamDto,
		@Body() body: ExpectationAmendmentRejectDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.expectationAmendmentService.reject(param.id, body, user);
	}
}
