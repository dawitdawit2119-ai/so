import { Injectable } from "@nestjs/common";
import { EntityManager, IsNull, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { TemplateSettingValue } from "@/so/entities/record/template/template_setting_value.entity";
import { CreateTemplateSettingValueDto } from "../dtos/template_setting_value.dto";

@Injectable()
export class TemplateSettingValueRepository extends TExtraCrudRepository<TemplateSettingValue> {
	constructor(
		@InjectRepository(TemplateSettingValue)
		private readonly templateSettingValueRepository: Repository<TemplateSettingValue>,
	) {
		super(templateSettingValueRepository, "templateSettingId");
	}

	private getRepo(manager?: EntityManager) {
		return manager
			? manager.getRepository(TemplateSettingValue)
			: this.templateSettingValueRepository;
	}

	async deleteUnitOverride(
		templateSettingId: string,
		unitId: string,
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		await repo.delete({ templateSettingId, unitId });
	}

	async findByTemplateSettingAndUnit(
		templateSettingId: string,
		unitId?: string | null,
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		return repo.findOne({
			where: {
				templateSettingId,
				unitId: unitId == null ? IsNull() : unitId,
			},
		});
	}

	async upsertValue(
		item: Partial<TemplateSettingValue>,
		manager?: EntityManager,
	): Promise<TemplateSettingValue> {
		const repo = this.getRepo(manager);

		const existing = await this.findByTemplateSettingAndUnit(
			item.templateSettingId as string,
			item.unitId ?? null,
			manager,
		);

		if (existing) {
			await repo.update(existing.id, {
				value: item.value,
				resourceId: item.resourceId ?? null,
			});
			return repo.findOneBy({ id: existing.id });
		}

		return repo.save(repo.create(item));
	}

	async bulkCreate(
		itemData: Array<
			CreateTemplateSettingValueDto & {
				unitId?: string | null;
				revertToDefault?: boolean;
			}
		>,
		manager?: EntityManager,
	) {
		const results: TemplateSettingValue[] = [];

		for (const data of itemData) {
			if (data.revertToDefault && data.unitId) {
				await this.deleteUnitOverride(
					data.templateSettingId,
					data.unitId,
					manager,
				);
				continue;
			}

			const saved = await this.upsertValue(
				{
					templateSettingId: data.templateSettingId,
					unitId: data.unitId ?? null,
					resourceId: data.resourceId ?? null,
					value: data.value ?? null,
				},
				manager,
			);
			if (saved) results.push(saved);
		}

		return results;
	}
}
