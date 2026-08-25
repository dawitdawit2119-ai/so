import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { PlanYearRepository } from "../repositories/plan-year.repository";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";

@Injectable()
export class PlanYearService extends TExtraCrudService<PlanYear> {
	constructor(
		private readonly planYearRepository: PlanYearRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(planYearRepository, rmsRMQClient);
	}
}
