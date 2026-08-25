import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { SiteSetting } from "@/so/entities/iam/site/site-setting.entity";
import { InjectRepository } from "@nestjs/typeorm";
import type { FindOptionsOrder, Repository } from "typeorm";
import { Injectable } from "@nestjs/common";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CreateSiteSettingDto } from "../dtos/site-setting.dto";

@Injectable()
export class SiteSettingRepository extends TExtraCrudRepository<SiteSetting> {
	constructor(
		@InjectRepository(SiteSetting)
		private readonly repo: Repository<SiteSetting>,
	) {
		super(repo, "siteId");
	}

	async findAllBySiteKey(
		key: string,
		query?: QueryParamsDto<SiteSetting>,
	): Promise<{ count: number; items: SiteSetting[] }> {
		const [items, count] = await this.repo.findAndCount({
			where: {
				site: [{ key }, { domain: key }],
			},
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && {
				order: query.order as FindOptionsOrder<SiteSetting>,
			}),
		});
		return { count, items };
	}

	async bulkCreate(items: CreateSiteSettingDto[]): Promise<SiteSetting[]> {
		const entities = this.repo.create(items);
		return this.repo.save(entities);
	}
}
