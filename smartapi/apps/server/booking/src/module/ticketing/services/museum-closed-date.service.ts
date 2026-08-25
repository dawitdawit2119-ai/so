import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { MuseumClosedDateRepository } from "../repositories/museum-closed-date.repository";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class MuseumClosedDateService extends TEntityCrudService<MuseumClosedDate> {
	constructor(
		private readonly museumClosedDateRepository: MuseumClosedDateRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(museumClosedDateRepository, rmsRMQClient);
	}
}
