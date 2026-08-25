import { MajorTaskParticipant } from "@/so/entities/performance/okr/major-task-participant.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";

@Injectable()
export class MajorTaskParticipantRepository extends TExtraCrudRepository<MajorTaskParticipant> {
	constructor(
		@InjectRepository(MajorTaskParticipant)
		private readonly majorTaskParticipantRepository: Repository<MajorTaskParticipant>,
	) {
		super(majorTaskParticipantRepository, "majorTaskId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<MajorTaskParticipant>,
		manager?: EntityManager,
	): Promise<{ count: number; items: MajorTaskParticipant[] }> {
		const repo = manager
			? manager.getRepository(MajorTaskParticipant)
			: this.majorTaskParticipantRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				majorTaskId: parentId,
			} as any,
			...options,
			relations: {
				position: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async findOne(
		id: string,
		manager?: EntityManager,
	): Promise<MajorTaskParticipant | null> {
		const repo = manager
			? manager.getRepository(MajorTaskParticipant)
			: this.majorTaskParticipantRepository;
		return await repo.findOne({
			where: {
				id,
			} as any,
			relations: {
				position: true,
			},
		});
	}
}
