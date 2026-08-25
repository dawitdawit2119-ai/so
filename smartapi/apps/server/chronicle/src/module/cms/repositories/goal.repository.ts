import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Goal } from "@/so/entities/chronicle/cms/goal.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { GoalParams } from "../dtos/goal.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class GoalRepository extends FileCrudRepository<Goal> {
	constructor(
		@InjectRepository(Goal)
		private readonly goalRepository: Repository<Goal>,
	) {
		super(goalRepository, "unitId");
	}

	async findAllGoal(
		parentId: string,
		query?: QueryParamsDto<Goal>,
		goalQuery?: GoalParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: Goal[] }> {
		const repo = manager
			? manager.getRepository<Goal>(this.goalRepository.metadata.target)
			: this.goalRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = goalQuery || {};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				isActive,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
