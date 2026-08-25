import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResourcePrice } from "@/so/entities/booking/resource-price.entity";
import { ResourcePriceRepository } from "../repositories/resource-price.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";

@Injectable()
export class ResourcePriceService extends TExtraCrudService<ResourcePrice> {
	constructor(
		private readonly resourcePriceRepository: ResourcePriceRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(resourcePriceRepository, rmsRMQClient);
	}
}
