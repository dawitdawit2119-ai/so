import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { MetabaseDashboardParameterRepository } from "../repositories/metabase-dashboard-parameter.repository";
import { MetabaseDashboardParameter } from "@/so/entities/chronicle/metabase/metabase-dashboard-parameter.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class MetabaseDashboardParameterService extends TExtraCrudService<MetabaseDashboardParameter> {
	constructor(
		private readonly metabaseDashboardParameterRepository: MetabaseDashboardParameterRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(metabaseDashboardParameterRepository, rmsRMQClient);
	}
}
