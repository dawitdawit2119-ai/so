import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { HeritageAssetPricing } from "@/so/entities/ticketing/heritage-asset-pricing.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class HeritageAssetPricingRepository extends TExtraCrudRepository<HeritageAssetPricing> {
	constructor(
		@InjectRepository(HeritageAssetPricing)
		private readonly heritageAssetPricingRepository: Repository<HeritageAssetPricing>,
	) {
		super(heritageAssetPricingRepository, "heritageAssetId");
	}
}
