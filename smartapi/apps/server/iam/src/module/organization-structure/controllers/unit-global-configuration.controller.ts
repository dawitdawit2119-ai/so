import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { GlobalUnitConfigurationService } from "../services/unit-global-configuration.service";
import { GlobalUnitConfigurationDto } from "../dtos/unit-global-configuration.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "GlobalUnitConfiguration" },
	createDto: GlobalUnitConfigurationDto,
	updateDto: GlobalUnitConfigurationDto,
};

@Controller({ path: "global-unit-configurations", version: "1" })
@ApiTags("Global Unit Configurations")
export class GlobalUnitConfigurationController extends TExtraCrudController<GlobalUnitConfiguration>(
	options,
) {
	constructor(
		private readonly unitConfService: GlobalUnitConfigurationService,
	) {
		super(unitConfService);
	}
}
