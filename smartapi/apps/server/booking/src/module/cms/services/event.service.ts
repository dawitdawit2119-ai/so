import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Event } from "@/so/entities/cms/event.entity";
import { EventRepository } from "../repositories/event.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class EventService extends FileCrudService<Event> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly eventRepository: EventRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			eventRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
