import { Injectable } from "@nestjs/common";
import { LessThan, MoreThan, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketAvailability } from "@/so/entities/ticketing/ticket-availability.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Day } from "@/so/utils/enums/ticketing/ticketing.enum";

@Injectable()
export class TicketAvailabilityRepository extends TEntityCrudRepository<TicketAvailability> {
	constructor(
		@InjectRepository(TicketAvailability)
		private readonly ticketAvailabilityRepository: Repository<TicketAvailability>,
	) {
		super(ticketAvailabilityRepository);
	}

	async getOverlaps(
		day: Day,
		startTime: string,
		endTime: string,
	): Promise<TicketAvailability[]> {
		return this.ticketAvailabilityRepository.find({
			where: {
				day,
				startTime: LessThan(endTime),
				endTime: MoreThan(startTime),
			},
		});
	}
}
