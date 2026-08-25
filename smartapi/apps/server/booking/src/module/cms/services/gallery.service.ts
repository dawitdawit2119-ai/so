import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Gallery } from "@/so/entities/cms/gallery.entity";
import { GalleryRepository } from "../repositories/gallery.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class GalleryService extends FileCrudService<Gallery> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly galleryRepository: GalleryRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			galleryRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
