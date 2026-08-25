import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, IsNull, Repository } from "typeorm";
import {
	TemplateConfigSnapshot,
	TemplateConfigSnapshotPayload,
} from "@/so/entities/record/template/template_config_snapshot.entity";

@Injectable()
export class TemplateConfigSnapshotRepository {
	constructor(
		@InjectRepository(TemplateConfigSnapshot)
		private readonly snapshotRepository: Repository<TemplateConfigSnapshot>,
	) {}

	private getRepo(manager?: EntityManager) {
		return manager
			? manager.getRepository(TemplateConfigSnapshot)
			: this.snapshotRepository;
	}

	async getLatestVersion(
		templateId: string,
		unitId?: string | null,
		manager?: EntityManager,
	): Promise<TemplateConfigSnapshot | null> {
		const repo = this.getRepo(manager);
		const where =
			unitId == null
				? { templateId, unitId: IsNull() }
				: { templateId, unitId };

		return repo.findOne({
			where,
			order: { version: "DESC" },
		});
	}

	async getByVersion(
		templateId: string,
		version: number,
		unitId?: string | null,
		manager?: EntityManager,
	): Promise<TemplateConfigSnapshot | null> {
		const repo = this.getRepo(manager);
		const where =
			unitId == null
				? { templateId, version, unitId: IsNull() }
				: { templateId, version, unitId };

		return repo.findOne({ where });
	}

	async listVersions(
		templateId: string,
		unitId?: string | null,
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		const qb = repo
			.createQueryBuilder("s")
			.where("s.template_id = :templateId", { templateId })
			.orderBy("s.version", "DESC");

		if (unitId === undefined) {
			return qb.getMany();
		}

		if (unitId == null) {
			qb.andWhere("s.unit_id IS NULL");
		} else {
			qb.andWhere("s.unit_id = :unitId", { unitId });
		}

		return qb.getMany();
	}

	async createSnapshot(
		entry: {
			templateId: string;
			unitId?: string | null;
			config: TemplateConfigSnapshotPayload;
			publishedBy: string;
		},
		manager?: EntityManager,
	) {
		const repo = this.getRepo(manager);
		const latest = await this.getLatestVersion(
			entry.templateId,
			entry.unitId ?? null,
			manager,
		);
		const version = (latest?.version ?? 0) + 1;

		return repo.save(
			repo.create({
				templateId: entry.templateId,
				unitId: entry.unitId ?? null,
				version,
				config: entry.config,
				publishedBy: entry.publishedBy,
				publishedAt: new Date(),
			}),
		);
	}
}
