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
	ApiForbiddenResponse,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { AchievementService } from "../services/achievement.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { AchievementRejectDto } from "../dtos/request/achievement-reject.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { AchievementRequestDto } from "../dtos/request/achievement.dto";
import { AchievementResponseDto } from "../dtos/response/achievement.dto";

const options: TEntityCrudOptions = {
	createDto: AchievementRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_ACHIEVEMENT],
	updateDto: AchievementRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_ACHIEVEMENT],
	deletePermission: [EPerformancePermissionKey.DELETE_ACHIEVEMENT],
	responseDto: AchievementResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_ACHIEVEMENT],
	findAllPermission: [EPerformancePermissionKey.VIEW_ACHIEVEMENT],
};

const approvePermission = [EPerformancePermissionKey.APPROVE_ACHIEVEMENT];

@Controller("achievements")
@ApiTags("OKR: Achievements")
@ApiBearerAuth()
export class AchievementController extends TExtraCrudController<Achievement>(
	options,
) {
	constructor(private readonly achievementService: AchievementService) {
		super(achievementService);
	}

	@Get("pending/:planYearId")
	@UseGuards(PermissionGuard(approvePermission))
	@ApiPaginationQuery()
	@ApiOperation({
		summary: "List pending achievements awaiting approval",
		description:
			"Returns achievements submitted by direct reports (positions whose parent is the caller's current position), including posts made under an active expectation amendment (`amendmentId` set).",
	})
	@ApiParam({
		name: "planYearId",
		format: "uuid",
		description: "Plan year used to scope pending achievements",
	})
	@ApiOkResponse({ type: [AchievementResponseDto] })
	async findPending(
		@Param("planYearId") planYearId: string,
		@QueryParams() query: QueryParamsDto<Achievement>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.achievementService.findPendingForApprover(
			planYearId,
			query,
			user,
		);
	}

	@Post(":id/approve")
	@HttpCode(HttpStatus.OK)
	@UseGuards(PermissionGuard(approvePermission))
	@ApiOperation({
		summary: "Approve a pending achievement",
		description: [
			"Approves the achievement and applies its value to expectation / detail-task rollups.",
			"Only the direct parent-position holder may approve.",
			"For closed periods, the achievement must have been created under an active amendment grant (or the period must still be open).",
			"Overachievement remark and task-transfer rules still apply.",
		].join(" "),
	})
	@ApiParam({
		name: "id",
		format: "uuid",
		description: "Pending achievement id",
	})
	@ApiOkResponse({ type: AchievementResponseDto })
	@ApiBadRequestResponse({
		description:
			"Not pending, period closed without amendment, or overachievement validation failed",
	})
	@ApiForbiddenResponse({
		description: "Caller is not the designated parent-position approver",
	})
	async approve(@Param() param: IdParamDto, @CurrentUser() user: TCurrentUser) {
		return this.achievementService.approve(param.id, user);
	}

	@Post(":id/reject")
	@HttpCode(HttpStatus.OK)
	@UseGuards(PermissionGuard(approvePermission))
	@ApiOperation({
		summary: "Reject a pending achievement",
		description:
			"Rejects the achievement without affecting performance rollups. Only the direct parent-position holder may reject.",
	})
	@ApiParam({
		name: "id",
		format: "uuid",
		description: "Pending achievement id",
	})
	@ApiBody({ type: AchievementRejectDto, required: false })
	@ApiOkResponse({ type: AchievementResponseDto })
	@ApiForbiddenResponse({
		description: "Caller is not the designated parent-position approver",
	})
	async reject(
		@Param() param: IdParamDto,
		@Body() body: AchievementRejectDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.achievementService.reject(param.id, body, user);
	}
}
