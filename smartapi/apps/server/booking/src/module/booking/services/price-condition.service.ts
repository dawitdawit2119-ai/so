import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { PriceCondition } from "@/so/entities/booking/price-condition.entity";
import { PriceConditionRepository } from "../repositories/price-condition.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PriceConditionService extends TExtraCrudService<PriceCondition> {
	constructor(
		private readonly priceConditionRepository: PriceConditionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(priceConditionRepository, rmsRMQClient);
	}
}
