import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { SocialMedia } from "@/so/entities/chronicle/cms/social-media.entity";
import { SocialMediaRepository } from "../repositories/social-media.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { SocialMediaParams } from "../dtos/social-media.dto";

@Injectable()
export class SocialMediaService extends TExtraCrudService<SocialMedia> {
	constructor(
		private readonly socialMediaRepository: SocialMediaRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(socialMediaRepository, rmsRMQClient);
	}

	async findAllSocialMedia(
		parentId: string,
		query: QueryParamsDto<SocialMedia>,
		socialmediaParams: SocialMediaParams,
	) {
		return await this.socialMediaRepository.findAllSocialMedia(
			parentId,
			query,
			socialmediaParams,
		);
	}
}
