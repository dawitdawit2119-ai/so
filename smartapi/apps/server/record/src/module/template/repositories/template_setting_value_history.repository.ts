import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, IsNull, Repository } from "typeorm";
import {
	TemplateSettingValueChangeType,
	TemplateSettingValueHistory,
} from "@/so/entities/record/template/template_setting_value_history.entity";

@Injectable()
export class TemplateSettingValueHistoryRepository {
	constructor(
		@InjectRepository(TemplateSettingValueHistory)
		private readonly historyRepository: Repository<TemplateSettingValueHistory>,
	) {}

	private getRepo(manager?: EntityManager) {
		return manager
			? manager.getRepository(TemplateSettingValueHistory)
			: this.historyRepository;
	}

	async insertHistory(
		entry: {
			templateSettingValueId?: string | null;
			templateSettingId: string;
			unitId?: string | null;
			value?: Record<string, unknown> | null;
			resourceId?: string | null;
			changedBy: string;
			changeType: TemplateSettingValueChangeType;
		},
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		return repo.save(
			repo.create({
				templateSettingValueId: entry.templateSettingValueId ?? null,
				templateSettingId: entry.templateSettingId,
				unitId: entry.unitId ?? null,
				value: entry.value ?? null,
				resourceId: entry.resourceId ?? null,
				changedBy: entry.changedBy,
				changeType: entry.changeType,
			}),
		);
	}

	async findByTemplateSettingId(
		templateSettingId: string,
		unitId?: string | null,
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		const qb = repo
			.createQueryBuilder("h")
			.where("h.template_setting_id = :templateSettingId", {
				templateSettingId,
			})
			.orderBy("h.created_at", "DESC");

		if (unitId === undefined) {
			return qb.getMany();
		}

		if (unitId == null) {
			qb.andWhere("h.unit_id IS NULL");
		} else {
			qb.andWhere("h.unit_id = :unitId", { unitId });
		}

		return qb.getMany();
	}

	async findById(id: string, manager?: EntityManager) {
		return this.getRepo(manager).findOne({ where: { id } });
	}
}
