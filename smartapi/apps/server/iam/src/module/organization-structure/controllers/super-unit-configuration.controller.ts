import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { SuperUnitConfiguration } from "@/so/entities/iam/organization-structure/super-unit-configuration.entity";
import { SuperUnitConfigurationService } from "../services/super-unit-configuration.service";
import { SuperUnitConfigurationDto } from "../dtos/super-unit-configuration.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	createDto: SuperUnitConfigurationDto,
	updateDto: SuperUnitConfigurationDto,
	createPermission: [EIamPermissionKey.CREATE_SUPER_UNIT_CONFIGURATION],
	updatePermission: [EIamPermissionKey.UPDATE_SUPER_UNIT_CONFIGURATION],
	deletePermission: [EIamPermissionKey.DELETE_SUPER_UNIT_CONFIGURATION],
};

@Controller({ path: "super-unit-configurations", version: "1" })
@ApiTags("Super Unit Configurations")
@ApiBearerAuth()
export class SuperUnitConfigurationController extends TExtraCrudController<SuperUnitConfiguration>(
	options,
) {
	constructor(
		private readonly superUnitConfService: SuperUnitConfigurationService,
	) {
		super(superUnitConfService);
	}
}
