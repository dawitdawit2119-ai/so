import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	MethodNotAllowedException,
	Param,
	Patch,
	Query,
	UseGuards,
} from "@nestjs/common";
import type { User } from "@/so/entities/iam/user/user.entity";
import { UserService } from "../services/user.service";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { UserApprovalDto, UserDto } from "../dtos/user.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { UserQueryParamsDto } from "../dtos/user-query.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { UpdateProfileDto } from "src/module/auth/dtos/auth.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "User" },
	createDto: UserDto,
	updateDto: UserDto,
	findAllPermission: [
		EPermissionKey.CAN_ACTIVATE_USER,
		EPermissionKey.CAN_APPROVE_NEW_USER,
		EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION,
		EPermissionKey.CAN_VIEW_ALL_USERS,
	],
};

@Controller({ path: "users", version: "1" })
@ApiTags("Users")
export class UserController extends TEntityCrudController<User>(options) {
	constructor(private readonly userService: UserService) {
		super(userService);
	}

	@Get("filter")
	@ApiPaginationQuery()
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_VIEW_ALL_USERS,
			EPermissionKey.CAN_ACTIVATE_USER,
		]),
	)
	async filterUsers(
		@QueryParams() query: QueryParamsDto<User>,
		@Query() userQueryParam: UserQueryParamsDto,
	) {
		return await this.userService.filterUsers(query, userQueryParam);
	}

	@Get("submitted")
	@ApiPaginationQuery()
	async getPendingUsers(@QueryParams() query: QueryParamsDto<User>) {
		return await this.userService.getPendingUsers(query);
	}

	@Patch("activate-user/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_ACTIVATE_USER]))
	@ActivityAudit({ objectType: "User", eventType: "user.activated" })
	async activateUser(@Param() idParam: IdParamDto) {
		return await this.userService.activateUser(idParam.id);
	}

	@Patch("deactivate-user/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_ACTIVATE_USER]))
	@ActivityAudit({ objectType: "User", eventType: "user.deactivated" })
	async deactivateUser(@Param() idParam: IdParamDto) {
		return await this.userService.deactivateUser(idParam.id);
	}

	@Patch("submit-application")
	@ActivityAudit({
		objectType: "User",
		eventType: "user.application_submitted",
	})
	async submitApplication(@CurrentUser() currentUser: TCurrentUser) {
		return await this.userService.submitUserApplication(currentUser);
	}

	@Patch("complete-dms-onboarding")
	@HttpCode(204)
	@ActivityAudit({
		objectType: "User",
		eventType: "user.dms_onboarding_completed",
	})
	async completeDmsOnboarding(@CurrentUser() currentUser: TCurrentUser) {
		return await this.userService.completeDmsOnboarding(currentUser);
	}

	@Get(":id/with-unit")
	async findAllWithUnit(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<User>,
	): Promise<{ count: number; items: User[] }> {
		return await this.userService.findUsersByUnit(param.id, query);
	}

	@Patch("approve/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_APPROVE_NEW_USER]))
	@ActivityAudit({ objectType: "User", eventType: "user.approved" })
	async approveUser(
		@Param() idParam: IdParamDto,
		@Body() userApprovalDto: UserApprovalDto,
		@CurrentUser() currentUser: TCurrentUser,
	) {
		return await this.userService.approveUser(
			idParam.id,
			userApprovalDto.status,
			currentUser,
		);
	}

	@Patch("update-users-profile/:id")
	@ApiBody({ type: UpdateProfileDto })
	@UseGuards(PermissionGuard([EPermissionKey.CAN_CHANGE_USERS_PROFILE]))
	@ActivityAudit({ objectType: "User", eventType: "user.profile_updated" })
	async updateProfile(
		@Param() idParam: IdParamDto,
		@Body() payload: UpdateProfileDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.userService.updateProfile(idParam.id, payload, user);
	}

	@Delete("/:id")
	@IsPublic(options.isDeletePublic ?? false)
	@UseGuards(PermissionGuard(options.deletePermission))
	@ActivityAudit({
		objectType: "User",
		eventType: "user.deletion_attempted",
	})
	async delete(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		throw new MethodNotAllowedException("user_deletion_not_allowed");
	}
}
