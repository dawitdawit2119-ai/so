import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { TicketTourGuideRepository } from "../repositories/ticket-tour-guide.repository";
import { TicketTourGuide } from "@/so/entities/ticketing/ticket-tour-guide.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketTourGuideService extends FileCrudService<TicketTourGuide> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly ticketTourGuideRepository: TicketTourGuideRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			ticketTourGuideRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
