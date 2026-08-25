import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { TicketPricing } from "@/so/entities/ticketing/ticket-pricing.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class TicketPricingRepository extends TExtraCrudRepository<TicketPricing> {
	constructor(
		@InjectRepository(TicketPricing)
		private readonly ticketPricingRepository: Repository<TicketPricing>,
	) {
		super(ticketPricingRepository, "ticketCategoryId");
	}

	async getTicketPricingForVisitors(
		visitors: { ticketCategoryId: string; ticketSubCategoryId: string }[],
		manager: EntityManager,
	) {
		const repo = manager.getRepository(TicketPricing);

		const allPricings = await repo.find({
			where: visitors.map((v) => ({
				ticketCategoryId: v.ticketCategoryId,
				ticketSubCategoryId: v.ticketSubCategoryId,
			})),
		});

		return visitors.map((v) =>
			allPricings.find(
				(p) =>
					p.ticketCategoryId === v.ticketCategoryId &&
					p.ticketSubCategoryId === v.ticketSubCategoryId,
			),
		);
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<TicketPricing>,
	): Promise<{ count: number; items: TicketPricing[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.ticketPricingRepository.findAndCount({
			where: {
				ticketCategoryId: parentId,
			},
			...options,
			relations: {
				ticketCategory: true,
				ticketSubCategory: true,
			},
		});

		return {
			count,
			items,
		};
	}
}
