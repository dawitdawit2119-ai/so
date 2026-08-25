import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { CarouselItem } from "@/so/entities/cms/carousel-item.entity";
import { CarouselItemRepository } from "../repositories/carousel-item.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class CarouselItemService extends FileCrudService<CarouselItem> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly carouselItemRepository: CarouselItemRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			carouselItemRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
