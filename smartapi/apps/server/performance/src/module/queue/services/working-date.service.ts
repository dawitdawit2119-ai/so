import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { WorkingDay } from "@/so/entities/performance/queue/working-date.entity";
import { WorkingDayRepository } from "../repositories/working-date.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";

@Injectable()
export class WorkingDayService extends TEntityCrudService<WorkingDay> {
	constructor(
		private readonly workingDayRepository: WorkingDayRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(workingDayRepository, rmsRMQClient);
	}
}
