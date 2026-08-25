import { Injectable } from "@nestjs/common";
import {
	EntityManager,
	LessThan,
	LessThanOrEqual,
	MoreThan,
	MoreThanOrEqual,
	Repository,
} from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketDiscountRule } from "@/so/entities/ticketing/ticket-discount-rule.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { EValidationType } from "@/so/utils/enums/ticketing/ticketing.enum";

@Injectable()
export class TicketDiscountRuleRepository extends TEntityCrudRepository<TicketDiscountRule> {
	constructor(
		@InjectRepository(TicketDiscountRule)
		private readonly ticketDiscountRuleRepository: Repository<TicketDiscountRule>,
	) {
		super(ticketDiscountRuleRepository);
	}

	async getDiscountRulesForVisitors(
		totalVisits: { FAN: string; totalVisit: number }[],
		manager: EntityManager,
	) {
		if (!totalVisits || totalVisits.length === 0) return [];

		const allRules = await manager.getRepository(TicketDiscountRule).find({
			where: { validationType: EValidationType.REPITITION },
		});

		console.log(allRules);

		const visitorRulesMap = totalVisits.map((visitor) => {
			const applicableRules = allRules.filter(
				(r) => r.min <= visitor.totalVisit && r.max >= visitor.totalVisit,
			);
			return {
				FAN: visitor.FAN,
				rules: applicableRules,
			};
		});

		return visitorRulesMap;
	}

	async getDiscountRuleByGroupSize(
		totalMembers: number,
		manager: EntityManager,
	) {
		return await manager.getRepository(TicketDiscountRule).find({
			where: {
				min: LessThanOrEqual(totalMembers),
				max: MoreThanOrEqual(totalMembers),
				validationType: EValidationType.GROUP_NUMBER,
			},
		});
	}
}
