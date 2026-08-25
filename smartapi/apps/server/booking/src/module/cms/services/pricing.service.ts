import { Inject, Injectable } from "@nestjs/common";
import { Pricing } from "@/so/entities/cms/pricing.entity";
import { PricingRepository } from "../repositories/pricing.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PricingService extends TEntityCrudService<Pricing> {
	constructor(
		private readonly pricingRepository: PricingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(pricingRepository, rmsRMQClient);
	}
}
