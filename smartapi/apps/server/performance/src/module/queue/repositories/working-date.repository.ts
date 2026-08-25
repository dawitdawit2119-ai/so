import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { WorkingDay } from "@/so/entities/performance/queue/working-date.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class WorkingDayRepository extends TEntityCrudRepository<WorkingDay> {
	constructor(
		@InjectRepository(WorkingDay)
		private readonly workingDayRepo: Repository<WorkingDay>,
	) {
		super(workingDayRepo);
	}
}
