import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { OrganizationSetting } from "@/so/entities/iam/organization-structure/organization-setting.entity";
import { OrganizationSettingService } from "../services/organization-setting.service";
import {
	CreateOrganizationSettingDto,
	UpdateOrganizationSettingDto,
} from "../dtos/organization-setting.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "OrganizationSetting" },
	createDto: CreateOrganizationSettingDto,
	updateDto: UpdateOrganizationSettingDto,
};

@Controller({ path: "organization-settings", version: "1" })
@ApiTags("Organization Settings")
@ApiBearerAuth()
export class OrganizationSettingController extends TExtraCrudController<OrganizationSetting>(
	options,
) {
	constructor(private readonly orgSettingService: OrganizationSettingService) {
		super(orgSettingService);
	}
}
