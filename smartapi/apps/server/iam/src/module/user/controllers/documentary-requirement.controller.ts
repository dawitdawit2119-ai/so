import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { BadRequestException, Controller, Get, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { DocumentaryRequirement } from "@/so/entities/iam/user/documentary-requirement.entity";
import { DocumentaryRequirementService } from "../services/documentary-requirement.service";
import { DocumentaryRequirementDto } from "../dtos/user.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { EUserDocumentType } from "@/so/utils/enums/user.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DocumentaryRequirement" },
	createDto: DocumentaryRequirementDto,
	updateDto: DocumentaryRequirementDto,
	createPermission: [EPermissionKey.CAN_SET_USER_REQUIREMENT_DOCUMENT],
	updatePermission: [EPermissionKey.CAN_SET_USER_REQUIREMENT_DOCUMENT],
	deletePermission: [EPermissionKey.CAN_SET_USER_REQUIREMENT_DOCUMENT],
};

@Controller({ path: "documentary-requirements", version: "1" })
@ApiTags("Documentary Requirements")
export class DocumentaryRequirementController extends TEntityCrudController<DocumentaryRequirement>(
	options,
) {
	constructor(private readonly roleService: DocumentaryRequirementService) {
		super(roleService);
	}

	@Get()
	@ApiPaginationQuery()
	@IsPublic()
	async findAll(
		@QueryParams() query: QueryParamsDto<DocumentaryRequirement>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.findAll(query, user);
	}

	@Get("/:type/type")
	@ApiPaginationQuery()
	@IsPublic()
	async findByType(
		@Param("type") type: EUserDocumentType,
		@QueryParams() query: QueryParamsDto<DocumentaryRequirement>,
	): Promise<DocumentaryRequirement | null> {
		if (!type || !Object.values(EUserDocumentType).includes(type)) {
			throw new BadRequestException(`Invalid document type: ${type}`);
		}
		return await this.roleService.findByType(type, query);
	}
}
