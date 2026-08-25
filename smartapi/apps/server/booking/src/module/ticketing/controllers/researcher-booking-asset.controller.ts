import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateResearcherBookingAssetDto,
	UpdateResearcherBookingAssetDto,
} from "../dtos/researcher-booking-asset.dto";
import { ResearcherBookingAsset } from "@/so/entities/ticketing/researcher-booking-asset.entity";
import { ResearcherBookingAssetService } from "../services/researcher-booking-asset.service";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherBookingAssetDto,
	updateDto: UpdateResearcherBookingAssetDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "researcher-booking-assets", version: "1" })
@ApiTags("Ticketing : Researcher Booking Asset")
@ApiBearerAuth()
export class ResearcherBookingAssetController extends TExtraCrudController<ResearcherBookingAsset>(
	options,
) {
	constructor(
		protected readonly ResearcherBookingAssetService: ResearcherBookingAssetService,
	) {
		super(ResearcherBookingAssetService);
	}
}
