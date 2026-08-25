import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Link } from "@/so/entities/chronicle/cms/link.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LinkParams } from "../dtos/link.dto";

@Injectable()
export class LinkRepository extends TExtraCrudRepository<Link> {
	constructor(
		@InjectRepository(Link)
		private readonly linkRepository: Repository<Link>,
	) {
		super(linkRepository, "unitId");
	}

	async findAllLink(
		parentId: string,
		query?: QueryParamsDto<Link>,
		contactQuery?: LinkParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: Link[] }> {
		const repo = manager
			? manager.getRepository<Link>(this.linkRepository.metadata.target)
			: this.linkRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = contactQuery || {};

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
