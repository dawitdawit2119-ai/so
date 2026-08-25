import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketTourGuide } from "@/so/entities/ticketing/ticket-tour-guide.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class TicketTourGuideRepository extends FileCrudRepository<TicketTourGuide> {
	constructor(
		@InjectRepository(TicketTourGuide)
		private readonly ticketTourRepository: Repository<TicketTourGuide>,
	) {
		super(ticketTourRepository);
	}
}
