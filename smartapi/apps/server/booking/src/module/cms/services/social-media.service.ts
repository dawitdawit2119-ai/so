import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { SocialMedia } from "@/so/entities/cms/social-media.entity";
import { SocialMediaRepository } from "../repositories/social-media.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class SocialMediaService extends FileCrudService<SocialMedia> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly socialMediaRepository: SocialMediaRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			socialMediaRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
