import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";

@Injectable()
export class DetailTaskParticipantRepository extends TExtraCrudRepository<DetailTaskParticipant> {
	constructor(
		@InjectRepository(DetailTaskParticipant)
		private readonly detailTaskParticipantRepository: Repository<DetailTaskParticipant>,
	) {
		super(detailTaskParticipantRepository, "detailTaskId");
	}
}
