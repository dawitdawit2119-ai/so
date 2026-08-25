import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { DetailTaskParticipantRepository } from "../repositories/detail-task-participant.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";

@Injectable()
export class DetailTaskParticipantService extends TExtraCrudService<DetailTaskParticipant> {
	constructor(
		private readonly detailTaskParticipantRepository: DetailTaskParticipantRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(detailTaskParticipantRepository, rmsRMQClient);
	}
}
