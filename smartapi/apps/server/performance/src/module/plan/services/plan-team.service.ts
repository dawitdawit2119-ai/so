import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { PlanTeamRepository } from "../repositories/plan-team.repository";
import { PlanTeam } from "@/so/entities/performance/plan/plan-team.entity";

@Injectable()
export class PlanTeamService extends TExtraCrudService<PlanTeam> {
	constructor(
		private readonly planTeamRepository: PlanTeamRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(planTeamRepository, rmsRMQClient);
	}
}
