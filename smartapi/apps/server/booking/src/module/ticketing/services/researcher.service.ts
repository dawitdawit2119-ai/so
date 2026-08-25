import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ResearcherRepository } from "../repositories/researcher.repository";
import { Researcher } from "@/so/entities/ticketing/researcher.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResearcherService extends TEntityCrudService<Researcher> {
	constructor(
		private readonly researcherRepository: ResearcherRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(researcherRepository, rmsRMQClient);
	}
}
