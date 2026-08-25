import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { OrganizationConfigurationService } from "../services/organization-configuration.service";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { OrganizationConfigurationDto } from "../dtos/organization-configuration.dto";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { GlobalOrganizationConfigurationDto } from "../dtos/organization-global-configuration.dto";
import { GlobalOrganizationConfigurationService } from "../services/organization-global-configuration.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "GlobalOrganizationConfiguration" },
	createDto: GlobalOrganizationConfigurationDto,
	updateDto: GlobalOrganizationConfigurationDto,
};

@Controller({ path: "organization-global-configurations", version: "1" })
@ApiTags("Global Organization Configurations")
export class GlobalOrganizationConfigurationController extends TExtraCrudController<GlobalOrganizationConfiguration>(
	options,
) {
	constructor(
		private readonly orgConfService: GlobalOrganizationConfigurationService,
	) {
		super(orgConfService);
	}
}
