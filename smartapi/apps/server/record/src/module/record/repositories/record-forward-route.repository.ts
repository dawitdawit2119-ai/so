import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordForwardRoute } from "@/so/entities/record/record/record-forward-route.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class RecordForwardRouteRepository extends TExtraCrudRepository<RecordForwardRoute> {
	constructor(
		@InjectRepository(RecordForwardRoute)
		private readonly repo: Repository<RecordForwardRoute>,
	) {
		super(repo, "currentPositionId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<RecordForwardRoute>,
		manager?: EntityManager,
	): Promise<{ count: number; items: RecordForwardRoute[] }> {
		const repo = manager
			? manager.getRepository(RecordForwardRoute)
			: this.repo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				currentPositionId: parentId,
			},
			relations: {
				targetPosition: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
