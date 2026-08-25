import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import {
	Body,
	Controller,
	Get,
	MethodNotAllowedException,
	Param,
	Post,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { UserDocument } from "@/so/entities/iam/user/user-document.entity";
import { UserDocumentService } from "../services/user-document.service";
import { UserDocumentApprovalDto, UserDocumentDto } from "../dtos/user.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";

const options: TEntityCrudOptions = {
	createDto: UserDocumentDto,
	maxFileSize: 7 * 1024 * 1024,
};

@Controller("user-documents")
@ApiTags("User Document")
@ApiBearerAuth()
export class UserDocumentController extends FileCrudController<UserDocument>(
	options,
) {
	constructor(protected readonly footerService: UserDocumentService) {
		super(footerService);
	}

	@Get("mine")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiPaginationQuery()
	async findAllMine(
		@QueryParams() query: QueryParamsDto<UserDocument>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.footerService.findAllMine(query, user.id);
	}

	@Get("mine-with-presigned")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiPaginationQuery()
	async findAllMineWithPresigned(
		@QueryParams() query: QueryParamsDto<UserDocument>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.footerService.findAllMineWithPresigned(query, user);
	}

	@Post("")
	@ApiBody({ type: options?.createDto })
	@UseGuards(PermissionGuard(options?.createPermission))
	async create(
		@Body() itemData: UserDocumentDto,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.userId = user.id;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.fileCrudService.create(itemData);
	}

	@Put("/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	async update(
		@Param() param: IdParamDto,
		@Body() itemData: UserDocumentDto,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.userId = user.id;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.fileCrudService.update(param.id, itemData);
	}

	@Post("/:id/response")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_APPROVE_NEW_USER]))
	async giveResponseToSubmittedDocument(
		@Param() IdParamDto: IdParamDto,
		@Body() userDocumentApprovalDto: UserDocumentApprovalDto,
		@CurrentUser() user: TCurrentUser,
	) {
		if (!IdParamDto.id || !userDocumentApprovalDto.status) {
			throw new MethodNotAllowedException("Invalid parameters");
		}
		return await this.footerService.giveResponseToSubmittedDocument(
			IdParamDto.id,
			userDocumentApprovalDto.status,
			user,
		);
	}
}
