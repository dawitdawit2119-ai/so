import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Site } from "@/so/entities/iam/site/site.entity";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { SiteRepository } from "../repositories/site.repository";

@Injectable()
export class SiteService extends TEntityCrudService<Site> {
	constructor(
		private readonly siteRepository: SiteRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(siteRepository, rmsRMQClient);
	}
}
