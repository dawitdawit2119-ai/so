import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { UnitDto } from "../dtos/unit.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { PositionConfiguration } from "@/so/entities/iam/organization-structure/position-configuration.entity";
import { UnitConfigurationService } from "../services/unit-configuration.service";
import { UnitConfigurationDto } from "../dtos/unit-configuration.dto";
import { PositionConfigurationDto } from "../dtos/position.dto";
import { PositionConfigurationService } from "../services/position-configuration.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "PositionConfiguration" },
	createDto: PositionConfigurationDto,
	updateDto: PositionConfigurationDto,
};

@Controller({ path: "position-configurations", version: "1" })
@ApiTags("Position Configurations")
export class PositionConfigurationController extends TExtraCrudController<PositionConfiguration>(
	options,
) {
	constructor(private readonly unitConfService: PositionConfigurationService) {
		super(unitConfService);
	}
}
