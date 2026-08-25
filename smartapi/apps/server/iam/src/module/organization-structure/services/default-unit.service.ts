import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { DefaultUnitRepository } from "../repositories/default-unit.repository";

@Injectable()
export class DefaultUnitService extends TExtraCrudService<DefaultUnit> {
	constructor(
		private readonly defaultUnitRepository: DefaultUnitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(defaultUnitRepository, rmsRMQClient);
	}
}
