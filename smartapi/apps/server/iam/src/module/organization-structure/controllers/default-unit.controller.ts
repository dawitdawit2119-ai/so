import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { DefaultUnitDto } from "../dtos/default-unit.dto";
import { DefaultUnitService } from "../services/default-unit.service";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DefaultUnit" },
	createDto: DefaultUnitDto,
	updateDto: DefaultUnitDto,
	createPermission: [EIamPermissionKey.CREATE_DEFAULT_UNIT],
	updatePermission: [EIamPermissionKey.UPDATE_DEFAULT_UNIT],
	deletePermission: [EIamPermissionKey.DELETE_DEFAULT_UNIT],
};

@Controller({ path: "default-units", version: "1" })
@ApiTags("Default Units")
@ApiBearerAuth()
export class DefaultUnitController extends TExtraCrudController<DefaultUnit>(
	options,
) {
	constructor(private readonly defaultUnitService: DefaultUnitService) {
		super(defaultUnitService);
	}
}
