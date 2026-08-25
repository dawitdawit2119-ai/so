import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateCustomerComplaintDto,
	CustomerComplaintAccessNumberDto,
	UpdateCustomerComplaintDto,
} from "../dtos/customer-complaint.dto";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CustomerComplaint } from "@/so/entities/chronicle/complaint/customer-complaint.entity";
import { CustomerComplaintService } from "../services/customer-complaint.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateCustomerComplaintDto,
	updateDto: UpdateCustomerComplaintDto,
	isCreatePublic: true,
	findAllPermission: [EPermissionKey.CAN_MANAGE_CUSTOMER_COMPLAINTS],
};

@Controller({ path: "customer-complaints", version: "1" })
@ApiTags("Complaint: Customer Complaint")
@ApiBearerAuth()
export class CustomerComplaintController extends FileCrudController<CustomerComplaint>(
	options,
) {
	constructor(
		protected readonly customerComplaintService: CustomerComplaintService,
	) {
		super(customerComplaintService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(query: QueryParamsDto<CustomerComplaint>) {
		return await this.CustomerComplaintService.findAll(query);
	}

	@Post("")
	@ApiBody({ type: CreateCustomerComplaintDto })
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options?.createPermission))
	async create(
		@Body() itemData: any,
		@OptionalCurrentTenant() tenantId: string,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		return await this.customerComplaintService.createCustomerComplaint(
			itemData,
		);
	}

	@Get("/access-number/:accessNumber")
	@IsPublic()
	async findByAccessNumber(@Param() param: CustomerComplaintAccessNumberDto) {
		return await this.customerComplaintService.findByAccessNumber(
			param.accessNumber,
		);
	}
}
