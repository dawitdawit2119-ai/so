import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NewsCategory } from "@/so/entities/chronicle/cms/news-category.entity";
import { NewsCategoryRepository } from "../repositories/news-category.repository";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { NewsCategoryParams } from "../dtos/news-category.dto";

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
			EMinioBucket.CMS_FILES,
		);
	}

	async findAllNewsCategoryWithPresigned(
		query: QueryParamsDto<NewsCategory>,
		newscategoryParams: NewsCategoryParams,
		parentId?: string,
	): Promise<{
		count: number;
		items: (NewsCategory & { fileInfo: MinioFileOptions; presigned: string })[];
	}> {
		const { count, items } =
			await this.newsCategoryRepository.findAllNewsCategory(
				parentId,
				query,
				newscategoryParams,
			);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item.fileInfo;
				if (!fileInfo) {
					return null;
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return { ...item, fileInfo: info, presigned };
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean) };
	}
}
