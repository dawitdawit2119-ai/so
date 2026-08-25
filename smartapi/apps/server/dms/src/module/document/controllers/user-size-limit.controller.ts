import { UserSizeLimit } from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { Controller, Get } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiOkResponse,
	ApiOperation,
	ApiTags,
} from "@nestjs/swagger";
import { UserSizeLimitDto } from "../dtos/size-limit.dto";
import { UserSizeLimitService } from "../services/user-size-limit.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "UserSizeLimit" },
	createDto: UserSizeLimitDto,
	updateDto: UserSizeLimitDto,
	createPermission: [EDmsPermissionKey.CREATE_USER_SIZE_LIMIT],
	updatePermission: [EDmsPermissionKey.UPDATE_USER_SIZE_LIMIT],
	deletePermission: [EDmsPermissionKey.DELETE_USER_SIZE_LIMIT],
};

@Controller({ path: "user-size-limits", version: "1" })
@ApiTags("User Size Limits")
@ApiBearerAuth()
export class UserSizeLimitController extends TExtraCrudController<UserSizeLimit>(
	options,
) {
	constructor(private readonly userSizeLimitService: UserSizeLimitService) {
		super(userSizeLimitService);
	}

	@Get("mine")
	@ApiOperation({
		summary: "Get the storage quota assigned to the current user",
	})
	@IsPublic(options.isFindPublic ?? false)
	@ApiOkResponse({ type: options.detailResponseDto ?? options.responseDto })
	async findOne(@CurrentUser() user: TCurrentUser) {
		return await this.userSizeLimitService.findMyLimit(user);
	}
}
