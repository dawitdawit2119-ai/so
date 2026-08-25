import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	dedupeTemplateSettingsByCode,
	groupTemplateSettings,
} from "../utils/group-template-settings";

@Injectable()
export class TemplateSettingRepository extends TExtraCrudRepository<TemplateSetting> {
	constructor(
		@InjectRepository(TemplateSetting)
		private readonly ormRepository: Repository<TemplateSetting>,
	) {
		super(ormRepository, "templateId");
	}

	async findAllByUnitId(
		templateId: string,
		unitId: string,
		query?: QueryParamsDto<TemplateSetting>,
		manager?: EntityManager,
	) {
		const repo = manager
			? manager.getRepository<TemplateSetting>(
					this.ormRepository.metadata.target,
				)
			: this.ormRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [rawItems] = await repo.findAndCount({
			where: { templateId },
			relations: {
				templateSettingValues: true,
				resourceType: true,
			},
			order: {
				rank: "ASC",
				...(options.order ?? {}),
			},
			...(options.skip !== undefined && { skip: options.skip }),
			...(options.take !== undefined && { take: options.take }),
		});

		const deduped = dedupeTemplateSettingsByCode(rawItems, unitId);
		const grouped = groupTemplateSettings(deduped);

		return {
			count: grouped.items.length,
			items: grouped.items,
			groups: grouped.groups,
		};
	}

	async findByIds(ids: string[], manager?: EntityManager) {
		if (!ids.length) return [];
		const repo = manager
			? manager.getRepository<TemplateSetting>(
					this.ormRepository.metadata.target,
				)
			: this.ormRepository;
		return repo.find({ where: { id: In(ids) } });
	}
}
