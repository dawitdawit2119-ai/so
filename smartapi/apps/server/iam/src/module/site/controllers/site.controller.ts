import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Site } from "@/so/entities/iam/site/site.entity";
import { SiteService } from "../services/site.service";
import { CreateSiteDto, UpdateSiteDto } from "../dtos/site.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Site" },
	createDto: CreateSiteDto,
	updateDto: UpdateSiteDto,
	createPermission: [EIamPermissionKey.CREATE_SITE],
	findAllPermission: [EIamPermissionKey.FIND_ALL_SITE],
	updatePermission: [EIamPermissionKey.UPDATE_SITE],
	deletePermission: [EIamPermissionKey.DELETE_SITE],
	softDeletePermission: [EIamPermissionKey.DELETE_SITE],
	hasSoftDelete: true,
};

@Controller({ path: "sites", version: "1" })
@ApiTags("Sites")
@ApiBearerAuth()
export class SiteController extends TEntityCrudController<Site>(options) {
	constructor(private readonly siteService: SiteService) {
		super(siteService);
	}
}
