import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Vision } from "@/so/entities/chronicle/cms/vision.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { VisionParams } from "../dtos/vision.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class VisionRepository extends TExtraCrudRepository<Vision> {
	constructor(
		@InjectRepository(Vision)
		private readonly visionRepository: Repository<Vision>,
	) {
		super(visionRepository, "unitId");
	}

	async findAllVision(
		parentId: string,
		query?: QueryParamsDto<Vision>,
		visionQuery?: VisionParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: Vision[] }> {
		const repo = manager
			? manager.getRepository<Vision>(this.visionRepository.metadata.target)
			: this.visionRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = visionQuery || {};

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
