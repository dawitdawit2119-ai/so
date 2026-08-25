import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { SocialMediaPost } from "@/so/entities/social-media/social-media-post.entity";
import { SocialMediaPostRepository } from "../repositories/social-media-post.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class SocialMediaPostService extends FileCrudService<SocialMediaPost> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly socialMediaPostRepository: SocialMediaPostRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			socialMediaPostRepository,
			EMinioBucket.SOCIAL_MEDIA_POSTS,
		);
	}
}
