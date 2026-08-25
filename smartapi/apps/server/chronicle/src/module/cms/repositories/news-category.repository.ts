import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NewsCategory } from "@/so/entities/chronicle/cms/news-category.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { NewsCategoryParams } from "../dtos/news-category.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class NewsCategoryRepository extends FileCrudRepository<NewsCategory> {
	constructor(
		@InjectRepository(NewsCategory)
		private readonly newsCategoryRepository: Repository<NewsCategory>,
	) {
		super(newsCategoryRepository, "unitId");
	}

	async findAllNewsCategory(
		parentId: string,
		query?: QueryParamsDto<NewsCategory>,
		newsCategoryQuery?: NewsCategoryParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: NewsCategory[] }> {
		const repo = manager
			? manager.getRepository<NewsCategory>(
					this.newsCategoryRepository.metadata.target,
				)
			: this.newsCategoryRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = newsCategoryQuery || {};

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
