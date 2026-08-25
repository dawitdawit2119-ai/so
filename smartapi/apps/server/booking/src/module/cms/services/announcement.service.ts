import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Announcement } from "@/so/entities/cms/announcement.entity";
import { AnnouncementRepository } from "../repositories/announcement.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class AnnouncementService extends FileCrudService<Announcement> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly announcementRepository: AnnouncementRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			announcementRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
