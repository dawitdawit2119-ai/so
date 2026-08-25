import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { DiscountPeriod } from "@/so/entities/booking/discount-period.entity";
import { DiscountPeriodRepository } from "../repositories/discount-period.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class DiscountPeriodService extends TExtraCrudService<DiscountPeriod> {
	constructor(
		private readonly discountPeriodRepository: DiscountPeriodRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(discountPeriodRepository, rmsRMQClient);
	}
}
