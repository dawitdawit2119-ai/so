import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBooking } from "@/so/entities/ticketing/ticket-booking.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { CreateTicketBookingDto } from "../dtos/ticket-booking.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { generateRandomString } from "@/so/utils/random";

@Injectable()
export class TicketBookingRepository extends TEntityCrudRepository<TicketBooking> {
	constructor(
		@InjectRepository(TicketBooking)
		private readonly ticketBookingRepository: Repository<TicketBooking>,
	) {
		super(ticketBookingRepository);
	}

	async findAll(query: QueryParamsDto<TicketBooking>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.ticketBookingRepository.findAndCount({
			...options,
			relations: {
				ticketBookingPayment: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async createNewBooking(
		itemData: CreateTicketBookingDto,
		manager: EntityManager,
	) {
		const accessNumber = generateRandomString(8).toUpperCase();
		const items = manager
			.getRepository(TicketBooking)
			.create({ ...itemData, accessNumber });
		await this.ticketBookingRepository.insert(items);
		return items;
	}

	async findOne(id: string) {
		return await this.ticketBookingRepository.findOne({
			where: {
				id,
			},
			relations: {
				ticketBookingPayment: {
					ticketBookingPaymentAttachments: true,
					ticketBookingPaymentDetails: true,
					ticketBookingDiscounts: true,
					ticketBookingVisitorPayments: true,
				},
				ticketBookingVisitors: {
					ticketVisitor: true,
				},
				ticketBookingTourGuides: {
					ticketTourGuide: true,
				},
			},
		});
	}

	async findByAccessNumber(accessNumber: string) {
		return await this.ticketBookingRepository.findOne({
			where: {
				accessNumber,
			},
			relations: {
				ticketBookingPayment: {
					ticketBookingPaymentAttachments: true,
					ticketBookingPaymentDetails: true,
					ticketBookingDiscounts: true,
					ticketBookingVisitorPayments: true,
				},
				ticketBookingVisitors: {
					ticketVisitor: true,
				},
				ticketBookingTourGuides: {
					ticketTourGuide: true,
				},
			},
		});
	}
}
