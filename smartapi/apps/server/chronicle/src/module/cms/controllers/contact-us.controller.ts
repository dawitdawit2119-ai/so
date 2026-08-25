import { ContactUs } from "@/so/entities/chronicle/cms/contact-us.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	ContactUsParams,
	CreateContactUsDto,
	UpdateContactUsDto,
} from "../dtos/contact-us.dto";
import { ContactUsService } from "../services/contact-us.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateContactUsDto,
	updateDto: UpdateContactUsDto,
	isCreatePublic: true,
};

@Controller({ path: "contact-us", version: "1" })
@ApiTags("CMS: Contact Us")
@ApiBearerAuth()
export class ContactUsController extends TExtraCrudController<ContactUs>(
	options,
) {
	constructor(protected readonly contactUsService: ContactUsService) {
		super(contactUsService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateContactUsDto })
	async create(
		@Body() itemData: CreateContactUsDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.contactUsService.create(itemData, user);
	}

	@Get("/list")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllContactUs(
		@QueryParams() query: QueryParamsDto<ContactUs>,
		@CurrentUser() user: TCurrentUser,
		@Query() contactUsParams: ContactUsParams,
	) {
		return await this.contactUsService.findAllContactUs(
			user.employee.unitId,
			query,
			contactUsParams,
		);
	}
}
