import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { News } from "@/so/entities/chronicle/cms/news.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { NewsParams } from "../dtos/news.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class NewsRepository extends FileCrudRepository<News> {
	constructor(
		@InjectRepository(News)
		private readonly newsRepository: Repository<News>,
	) {
		super(newsRepository, "newsCategoryId");
	}

	async findAllNews(
		parentId: string,
		query?: QueryParamsDto<News>,
		newsQuery?: NewsParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: News[] }> {
		const repo = manager
			? manager.getRepository<News>(this.newsRepository.metadata.target)
			: this.newsRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive, isFeatured } = newsQuery || {};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				isActive,
				isFeatured,
			},
			...options,
			relations: {
				newsCategory: true,
			},
		});

		return {
			count,
			items,
		};
	}
}
