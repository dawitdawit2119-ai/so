import { Injectable, Inject } from "@nestjs/common";
import { SocialMediaAccount } from "@/so/entities/social-media/social-media-account.entity";
import { SocialMediaAccountRepository } from "../repositories/social-media-account.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";

@Injectable()
export class SocialMediaAccountService extends TEntityCrudService<SocialMediaAccount> {
	constructor(
		private readonly socialMediaAccountRepository: SocialMediaAccountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(socialMediaAccountRepository, rmsRMQClient);
	}
}
