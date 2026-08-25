import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { HeritageAssetPricingRepository } from "../repositories/heritage-asset-pricing.repository";
import { HeritageAssetPricing } from "@/so/entities/ticketing/heritage-asset-pricing.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class HeritageAssetPricingService extends TExtraCrudService<HeritageAssetPricing> {
	constructor(
		private readonly heritageAssetPricingRepository: HeritageAssetPricingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(heritageAssetPricingRepository, rmsRMQClient);
	}
}
