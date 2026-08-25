import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Seal } from "@/so/entities/iam/record-element/seal.entity";
import { SealDto } from "../dto/seal.dto";
import { SealService } from "../service/seal.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { EBase64Type } from "@/so/modules/minio/minio.type";

const options: TEntityCrudOptions = {
	createDto: SealDto,
	maxFileSize: 2 * 1024 * 1024,
	fileTypes: [
		EBase64Type.PNG,
		EBase64Type.JPG,
		EBase64Type.JPEG,
		EBase64Type.SVG,
	],
};

@Controller("seals")
@ApiTags("Seals")
@ApiBearerAuth()
export class SealController extends FileCrudController<Seal>(options) {
	constructor(protected readonly sealService: SealService) {
		super(sealService);
	}

	@Get("/list/:id")
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@QueryParams({
			order: {
				createdAt: "DESC",
			},
		})
		query: any,
		@Param() itemData: IdParamDto,
	) {
		return await this.fileCrudService.findAll(query, itemData.id);
	}
}
