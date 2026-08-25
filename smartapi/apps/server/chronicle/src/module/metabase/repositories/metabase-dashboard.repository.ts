import { Injectable } from "@nestjs/common";
import { Repository, In, IsNull } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { MetabaseDashboard } from "@/so/entities/chronicle/metabase/metabase-dashboard.entity";
import { MetabaseDashboardParamsDto } from "../dtos/metabase-dashboard.dto";
import { ELocale } from "@/so/utils/enums/metabase/metabase.enum";

@Injectable()
export class MetabaseDashboardRepository extends TEntityCrudRepository<MetabaseDashboard> {
	constructor(
		@InjectRepository(MetabaseDashboard)
		private readonly metabaseDashboardRepository: Repository<MetabaseDashboard>,
	) {
		super(metabaseDashboardRepository);
	}

	async findAllPermitedDashboard(
		query: MetabaseDashboardParamsDto,
		permissions: string[],
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.metabaseDashboardRepository.findAndCount({
			where: [
				{
					permissionId: In(permissions),
					locale: query.locale,
				},
				{
					permissionId: IsNull(),
					locale: query.locale,
				},
			],
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string) {
		return await this.metabaseDashboardRepository.findOne({
			where: {
				id,
			},
			relations: {
				metabaseDashboardParameters: true,
			},
		});
	}

	async findOneByKey(key: string, query: MetabaseDashboardParamsDto) {
		const { locale } = query;
		return await this.metabaseDashboardRepository.findOne({
			where: {
				key,
				locale,
			},
			relations: {
				metabaseDashboardParameters: true,
			},
		});
	}
}
