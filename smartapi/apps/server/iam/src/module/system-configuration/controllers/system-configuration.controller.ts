import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { SystemConfigurationService } from "../services/system-configuration.service";
import {
	CreateSystemConfigurationDto,
	UpdateSystemConfigurationDto,
} from "../dtos/system-configuration.dto";
import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "SystemConfiguration" },
	createDto: CreateSystemConfigurationDto,
	updateDto: UpdateSystemConfigurationDto,
	createPermission: [EIamPermissionKey.CREATE_SYSTEM_CONFIGURATION],
	updatePermission: [EIamPermissionKey.UPDATE_SYSTEM_CONFIGURATION],
	deletePermission: [EIamPermissionKey.DELETE_SYSTEM_CONFIGURATION],
};

@Controller({ path: "system-configurations", version: "1" })
@ApiTags("System Configurations")
@ApiBearerAuth()
export class SystemConfigurationController extends TEntityCrudController<SystemConfiguration>(
	options,
) {
	constructor(
		private readonly systemConfigurationService: SystemConfigurationService,
	) {
		super(systemConfigurationService);
	}
}
