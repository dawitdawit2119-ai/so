import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TicketAvailabilityRepository } from "../repositories/ticket-availability.repository";
import { TicketAvailability } from "@/so/entities/ticketing/ticket-availability.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { UpdateResult } from "typeorm";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketAvailabilityService extends TEntityCrudService<TicketAvailability> {
	constructor(
		private readonly ticketAvailabilityRepository: TicketAvailabilityRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketAvailabilityRepository, rmsRMQClient);
	}

	async create(itemData: Partial<TicketAvailability>) {
		const overlaps = await this.ticketAvailabilityRepository.getOverlaps(
			itemData.day,
			itemData.startTime,
			itemData.endTime,
		);
		if (overlaps.length) {
			throw new BadRequestException({
				message: "This time has overlap",
				overlaps,
			});
		}

		return await this.ticketAvailabilityRepository.create(itemData);
	}

	async update(id: string, itemData, user?: TCurrentUser): Promise<any> {
		const overlaps = await this.ticketAvailabilityRepository.getOverlaps(
			itemData.day,
			itemData.startTime,
			itemData.endTime,
		);
		if (overlaps.length) {
			throw new BadRequestException({
				message: "This time has overlap",
				overlaps,
			});
		}
		return await this.ticketAvailabilityRepository.update(id, itemData);
	}
}
