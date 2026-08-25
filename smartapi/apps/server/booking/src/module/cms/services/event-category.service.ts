import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EventCategory } from "@/so/entities/cms/event-category.entity";
import { EventCategoryRepository } from "../repositories/event-category.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class EventCategoryService extends FileCrudService<EventCategory> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly eventCategoryRepository: EventCategoryRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			eventCategoryRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}

	async create(itemData: any) {
		super.validateFileInfo(itemData.fileInfo);
		let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
		if (!itemData.fileInfo.bucket) {
			fileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.fileInfo,
				this.bucket,
			);
		}

		const item = await this.eventCategoryRepository.create({
			...itemData,
			fileInfo: fileInfo?.fileInfo,
		});

		return {
			...item,
			fileInfo: fileInfo?.fileInfo,
			presigned: fileInfo?.presigned,
		};
	}
}
