import { MajorTaskParticipant } from "@/so/entities/performance/okr/major-task-participant.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { MajorTaskParticipantRepository } from "../repositories/major-task-participant.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";

@Injectable()
export class MajorTaskParticipantService extends TExtraCrudService<MajorTaskParticipant> {
	constructor(
		private readonly majorTaskParticipantRepository: MajorTaskParticipantRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(majorTaskParticipantRepository, rmsRMQClient);
	}
}
