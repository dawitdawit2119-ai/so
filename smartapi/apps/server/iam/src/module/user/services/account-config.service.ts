import { Injectable } from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { AccountConfigurationRepository } from "../repositories/account-config.repository";
import { AccountConfiguration } from "@/so/entities/iam/user/account-config.entity";

@Injectable()
export class AccountConfigService extends TExtraCrudService<AccountConfiguration> {
	constructor(
		private readonly applicationConfigRepo: AccountConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(applicationConfigRepo, rmsRMQClient);
	}
}
