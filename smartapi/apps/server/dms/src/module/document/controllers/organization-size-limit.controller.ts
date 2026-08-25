import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { OrganizationSizeLimitDto } from "../dtos/size-limit.dto";
import { OrganizationSizeLimitService } from "../services/organization-size-limit.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "OrganizationSizeLimit" },
	createDto: OrganizationSizeLimitDto,
	updateDto: OrganizationSizeLimitDto,
	createPermission: [EDmsPermissionKey.CREATE_ORGANIZATION_SIZE_LIMIT],
	updatePermission: [EDmsPermissionKey.UPDATE_ORGANIZATION_SIZE_LIMIT],
	deletePermission: [EDmsPermissionKey.DELETE_ORGANIZATION_SIZE_LIMIT],
};

@Controller({ path: "organization-size-limits", version: "1" })
@ApiTags("Organization Size Limits")
@ApiBearerAuth()
export class OrganizationSizeLimitController extends TExtraCrudController<OrganizationSizeLimit>(
	options,
) {
	constructor(
		private readonly organizationSizeLimitService: OrganizationSizeLimitService,
	) {
		super(organizationSizeLimitService);
	}
}
