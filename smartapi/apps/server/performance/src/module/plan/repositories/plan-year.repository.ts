import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { getEthiopianYearRange } from "@/so/utils/date-convertor";

@Injectable()
export class PlanYearRepository extends TExtraCrudRepository<PlanYear> {
	constructor(
		@InjectRepository(PlanYear)
		private readonly planYearRepo: Repository<PlanYear>,
	) {
		super(planYearRepo, "organizationId");
	}

	async create(itemData: PlanYear, manager?: EntityManager) {
		const { gregorian, ethiopian } = await getEthiopianYearRange(itemData.year);
		const startDate = gregorian.start;
		const endDate = gregorian.end;
		const amharicStartDate = ethiopian.start;
		const amharicEndDate = ethiopian.end;
		const repo = manager ? manager.getRepository(PlanYear) : this.planYearRepo;
		const items = repo.create({
			...itemData,
			startDate,
			amharicStartDate,
			endDate,
			amharicEndDate,
		});
		await repo.insert(items);
		return items;
	}
}
