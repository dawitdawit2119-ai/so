import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { GoalParticipantRepository } from "../repositories/goal-participant.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { GoalParticipant } from "@/so/entities/performance/okr/goal-participant.entity";

@Injectable()
export class GoalParticipantService extends TExtraCrudService<GoalParticipant> {
	constructor(
		private readonly goalParticipantRepository: GoalParticipantRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(goalParticipantRepository, rmsRMQClient);
	}
}
