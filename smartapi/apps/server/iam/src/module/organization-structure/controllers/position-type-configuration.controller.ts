import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PositionTypeConfigurationRequestDto } from "../dtos/position-type-configuration.dto";
import { PositionTypeConfigurationResponseDto } from "../dtos/position-type-configuration.response.dto";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";
import { PositionTypeConfigurationService } from "../services/position-type-configuration.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "PositionTypeConfiguration" },
	createDto: PositionTypeConfigurationRequestDto,
	updateDto: PositionTypeConfigurationRequestDto,
	responseDto: PositionTypeConfigurationResponseDto,
};

@Controller("position-type-configurations")
@ApiTags("Position Type Configurations")
@ApiBearerAuth()
export class PositionTypeConfigurationController extends TExtraCrudController<PositionTypeConfiguration>(
	options,
) {
	constructor(
		protected readonly positionTypeConfigurationService: PositionTypeConfigurationService,
	) {
		super(positionTypeConfigurationService);
	}
}
