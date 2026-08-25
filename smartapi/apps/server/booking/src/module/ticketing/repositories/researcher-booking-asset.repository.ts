import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResearcherBookingAsset } from "@/so/entities/ticketing/researcher-booking-asset.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class ResearcherBookingAssetRepository extends TExtraCrudRepository<ResearcherBookingAsset> {
	constructor(
		@InjectRepository(ResearcherBookingAsset)
		private readonly researcherBookingAssetRepository: Repository<ResearcherBookingAsset>,
	) {
		super(researcherBookingAssetRepository, "researcherBookingId");
	}
}
