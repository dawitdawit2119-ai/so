import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UnitSetting } from "@/so/entities/iam/organization-structure/unit-setting.entity";
import { UnitSettingService } from "../services/unit-setting.service";
import {
	CreateUnitSettingDto,
	UpdateUnitSettingDto,
} from "../dtos/unit-setting.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "UnitSetting" },
	createDto: CreateUnitSettingDto,
	updateDto: UpdateUnitSettingDto,
};

@Controller({ path: "unit-settings", version: "1" })
@ApiTags("Unit Settings")
@ApiBearerAuth()
export class UnitSettingController extends TExtraCrudController<UnitSetting>(
	options,
) {
	constructor(private readonly unitSettingService: UnitSettingService) {
		super(unitSettingService);
	}
}
