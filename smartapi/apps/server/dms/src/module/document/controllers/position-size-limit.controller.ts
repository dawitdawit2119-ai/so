import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PositionSizeLimitDto } from "../dtos/size-limit.dto";
import { PositionSizeLimitService } from "../services/position-size-limit.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "PositionSizeLimit" },
	createDto: PositionSizeLimitDto,
	updateDto: PositionSizeLimitDto,
	createPermission: [EDmsPermissionKey.CREATE_POSITION_SIZE_LIMIT],
	updatePermission: [EDmsPermissionKey.UPDATE_POSITION_SIZE_LIMIT],
	deletePermission: [EDmsPermissionKey.DELETE_POSITION_SIZE_LIMIT],
};

@Controller({ path: "position-size-limits", version: "1" })
@ApiTags("Position Size Limits")
@ApiBearerAuth()
export class PositionSizeLimitController extends TExtraCrudController<PositionSizeLimit>(
	options,
) {
	constructor(
		private readonly positionSizeLimitService: PositionSizeLimitService,
	) {
		super(positionSizeLimitService);
	}
}
