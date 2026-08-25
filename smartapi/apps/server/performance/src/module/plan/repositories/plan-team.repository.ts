import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PlanTeam } from "@/so/entities/performance/plan/plan-team.entity";

@Injectable()
export class PlanTeamRepository extends TExtraCrudRepository<PlanTeam> {
	constructor(
		@InjectRepository(PlanTeam)
		private readonly planTeamRepo: Repository<PlanTeam>,
	) {
		super(planTeamRepo, "positionId");
	}
}
