import { Link } from "@/so/entities/chronicle/cms/link.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { LinkParams, CreateLinkDto, UpdateLinkDto } from "../dtos/link.dto";
import { LinkService } from "../services/link.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateLinkDto,
	updateDto: UpdateLinkDto,
	isCreatePublic: true,
};

@Controller({ path: "link", version: "1" })
@ApiTags("CMS: Link")
@ApiBearerAuth()
export class LinkController extends TExtraCrudController<Link>(options) {
	constructor(protected readonly linkService: LinkService) {
		super(linkService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateLinkDto })
	async create(
		@Body() itemData: CreateLinkDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.linkService.create(itemData, user);
	}

	@Get("/list")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllLink(
		@QueryParams() query: QueryParamsDto<Link>,
		@CurrentUser() user: TCurrentUser,
		@Query() linkParams: LinkParams,
	) {
		return await this.linkService.findAllLink(
			user.employee.unitId,
			query,
			linkParams,
		);
	}
}
