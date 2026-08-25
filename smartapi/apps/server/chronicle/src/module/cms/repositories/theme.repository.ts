import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Theme } from "@/so/entities/chronicle/cms/theme.entity";
import { ThemeParams } from "../dtos/theme.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class ThemeRepository extends FileCrudRepository<Theme> {
	constructor(
		@InjectRepository(Theme)
		private readonly themeRepository: Repository<Theme>,
	) {
		super(themeRepository, "unitId");
	}

	async createBulk(itemData: Theme[]): Promise<Theme[]> {
		const items = this.themeRepository.create(itemData);
		await this.themeRepository.save(items);
		return items;
	}

	async findAllTheme(
		parentId: string,
		query?: QueryParamsDto<Theme>,
		themeQuery?: ThemeParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: Theme[] }> {
		const repo = manager
			? manager.getRepository<Theme>(this.themeRepository.metadata.target)
			: this.themeRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = themeQuery || {};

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
