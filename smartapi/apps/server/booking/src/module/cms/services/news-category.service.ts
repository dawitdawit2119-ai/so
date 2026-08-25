import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { NewsCategory } from "@/so/entities/cms/news-category.entity";
import { NewsCategoryRepository } from "../repositories/news-category.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class NewsCategoryService extends FileCrudService<NewsCategory> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly newsCategoryRepository: NewsCategoryRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			newsCategoryRepository,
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

		const item = await this.newsCategoryRepository.create({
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
