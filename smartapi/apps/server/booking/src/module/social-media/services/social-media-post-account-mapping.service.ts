import { Injectable, Inject } from "@nestjs/common";
import { SocialMediaPostAccountMapping } from "@/so/entities/social-media/social-media-post-account-mapping.entity";
import { SocialMediaPostAccountMappingRepository } from "../repositories/social-media-post-account-mapping.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class SocialMediaPostAccountMappingService extends TExtraCrudService<SocialMediaPostAccountMapping> {
	constructor(
		private readonly socialMediaPostAccountMappingRepository: SocialMediaPostAccountMappingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(socialMediaPostAccountMappingRepository, rmsRMQClient);
	}
}
