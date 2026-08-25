import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import type { Permission } from "@/so/entities/iam/user/permission.entity";
import { ApiTags } from "@nestjs/swagger";
import { TenantDto } from "../dtos/tenant.dto";
import { TenantService } from "../services/tenant.service";

const options: TEntityCrudOptions = {
	createDto: TenantDto,
	updateDto: TenantDto,
};

@Controller({ path: "tenants", version: "1" })
@ApiTags("Booking: Tenants")
export class TenantController extends TEntityCrudController<Permission>(
	options,
) {
	constructor(private readonly roleService: TenantService) {
		super(roleService);
	}
}
