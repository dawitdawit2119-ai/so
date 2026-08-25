import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, FindOptionsWhere, Repository } from "typeorm";
import { ActivityAudit } from "../entities/activity-audit.entity";
import { CreateActivityAuditDto } from "../../mezgeb.dto";

export type TActivityAuditPaging = { skip?: number; take?: number };

export type TActivityAuditFilter = {
	eventType?: string;
	objectType?: string;
	userId?: string;
	outcome?: "Success" | "Failure";
	application?: string;
	from?: string;
	to?: string;
};

@Injectable()
export class ActivityAuditService {
	constructor(
		@InjectRepository(ActivityAudit)
		private activityAuditRepository: Repository<ActivityAudit>,
	) {}

	async create(data: CreateActivityAuditDto) {
		const activity = this.activityAuditRepository.create({
			...data,
			application: data.application ?? "DEFAULT",
			module: data.module ?? "DEFAULT",
		});
		await this.activityAuditRepository.insert(activity);
	}

	/**
	 * Timeline for a single object. Successes only — this is the end-user feed.
	 *
	 * ponytail: does not check that the caller may see the object itself; that
	 * would need each objectType's ACL. Callers reach it with an id they already
	 * hold. Add a per-objectType authorizer here if ids become guessable.
	 */
	async findByObject(
		objectType: string,
		objectId: string,
		{ skip, take }: TActivityAuditPaging,
	) {
		const [items, count] = await this.activityAuditRepository.findAndCount({
			where: { objectType, objectId, outcome: "Success" },
			order: { createdAt: "DESC" },
			skip: skip ?? 0,
			take: Math.min(take ?? 25, 100),
		});
		return { count, items };
	}

	/** The caller's own activity, successes and failures. */
	async findMine(userId: string, { skip, take }: TActivityAuditPaging) {
		const [items, count] = await this.activityAuditRepository.findAndCount({
			where: { userId },
			order: { createdAt: "DESC" },
			skip: skip ?? 0,
			take: Math.min(take ?? 25, 100),
		});
		return { count, items };
	}

	/** Org-wide compliance trail. Permission-gated at the controller. */
	async findAll(
		filter: TActivityAuditFilter,
		{ skip, take }: TActivityAuditPaging,
	) {
		const where: FindOptionsWhere<ActivityAudit> = {};
		if (filter.eventType) where.eventType = filter.eventType;
		if (filter.objectType) where.objectType = filter.objectType;
		if (filter.userId) where.userId = filter.userId;
		if (filter.outcome) where.outcome = filter.outcome;
		if (filter.application) where.application = filter.application;
		if (filter.from && filter.to) {
			where.createdAt = Between(new Date(filter.from), new Date(filter.to));
		}

		const [items, count] = await this.activityAuditRepository.findAndCount({
			where,
			order: { createdAt: "DESC" },
			skip: skip ?? 0,
			take: Math.min(take ?? 25, 100),
		});
		return { count, items };
	}
}
