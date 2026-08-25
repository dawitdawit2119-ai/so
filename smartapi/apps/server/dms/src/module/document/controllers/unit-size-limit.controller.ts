import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UnitSizeLimitDto } from "../dtos/size-limit.dto";
import { UnitSizeLimitService } from "../services/unit-size-limit.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "UnitSizeLimit" },
	createDto: UnitSizeLimitDto,
	updateDto: UnitSizeLimitDto,
	createPermission: [EDmsPermissionKey.CREATE_UNIT_SIZE_LIMIT],
	updatePermission: [EDmsPermissionKey.UPDATE_UNIT_SIZE_LIMIT],
	deletePermission: [EDmsPermissionKey.DELETE_UNIT_SIZE_LIMIT],
};

@Controller({ path: "unit-size-limits", version: "1" })
@ApiTags("Unit Size Limits")
@ApiBearerAuth()
export class UnitSizeLimitController extends TExtraCrudController<UnitSizeLimit>(
	options,
) {
	constructor(private readonly unitSizeLimitService: UnitSizeLimitService) {
		super(unitSizeLimitService);
	}
}
