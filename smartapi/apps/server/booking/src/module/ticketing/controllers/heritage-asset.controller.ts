import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateHeritageAssetDto,
	UpdateHeritageAssetDto,
} from "../dtos/heritage-asset.dto";
import { HeritageAsset } from "@/so/entities/ticketing/heritage-asset.entity";
import { HeritageAssetService } from "../services/heritage-asset.service";

const options: TEntityCrudOptions = {
	createDto: CreateHeritageAssetDto,
	updateDto: UpdateHeritageAssetDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "heritage-assets", version: "1" })
@ApiTags("Ticketing : Heritage Asset")
@ApiBearerAuth()
export class HeritageAssetController extends FileCrudController<HeritageAsset>(
	options,
) {
	constructor(protected readonly heritageAssetService: HeritageAssetService) {
		super(heritageAssetService);
	}
}
