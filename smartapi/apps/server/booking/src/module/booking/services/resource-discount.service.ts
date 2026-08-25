import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResourceDiscount } from "@/so/entities/booking/resource-discount.entity";
import { ResourceDiscountRepository } from "../repositories/resource-discount.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResourceDiscountService extends TExtraCrudService<ResourceDiscount> {
	constructor(
		private readonly resourceDiscountRepository: ResourceDiscountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(resourceDiscountRepository, rmsRMQClient);
	}
}
