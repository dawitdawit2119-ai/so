import { GoalParticipant } from "@/so/entities/performance/okr/goal-participant.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";

@Injectable()
export class GoalParticipantRepository extends TExtraCrudRepository<GoalParticipant> {
	constructor(
		@InjectRepository(GoalParticipant)
		private readonly goalParticipantRepository: Repository<GoalParticipant>,
	) {
		super(goalParticipantRepository, "goalId");
	}
}
