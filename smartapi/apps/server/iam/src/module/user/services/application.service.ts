import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Injectable } from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ApplicationRepository } from "../repositories/application.repository";
import { Application } from "@/so/entities/iam/user/application.entity";

@Injectable()
export class ApplicationService extends TEntityCrudService<Application> {
	constructor(
		private readonly applicationRepository: ApplicationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(applicationRepository, rmsRMQClient);
	}
}
