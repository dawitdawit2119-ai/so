import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { ResourceImage } from "@/so/entities/booking/resource-image.entity";
import { ResourceImageRepository } from "../repositories/resource-image.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResourceImageService extends FileCrudService<ResourceImage> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly resourceImageRepository: ResourceImageRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			resourceImageRepository,
			EMinioBucket.RESOURCE_IMAGES,
		);
	}
}
