import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { News } from "@/so/entities/cms/news.entity";
import { NewsRepository } from "../repositories/news.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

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
			EMinioBucket.ATTACHMENTS,
		);
	}

	async publishNews(id: string) {
		return this.newsRepository.publishNews(id);
	}
}
