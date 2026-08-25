import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { News } from "@/so/entities/chronicle/cms/news.entity";
import { NewsRepository } from "../repositories/news.repository";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { NewsParams } from "../dtos/news.dto";

@Injectable()
export class NewsService extends FileCrudService<News> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly newsRepository: NewsRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			newsRepository,
			EMinioBucket.CMS_FILES,
		);
	}

	async findAllNewsWithPresigned(
		query: QueryParamsDto<News>,
		newsParams: NewsParams,
		parentId?: string,
	): Promise<{
		count: number;
		items: (News & { fileInfo: MinioFileOptions; presigned: string })[];
	}> {
		const { count, items } = await this.newsRepository.findAllNews(
			parentId,
			query,
			newsParams,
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
