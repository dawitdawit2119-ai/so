import { Injectable, Inject } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { RecordForwardRoute } from "@/so/entities/record/record/record-forward-route.entity";
import { RecordForwardRouteRepository } from "../repositories/record-forward-route.repository";

@Injectable()
export class RecordForwardRouteService extends TExtraCrudService<RecordForwardRoute> {
	constructor(
		private readonly recordForwardRouteRepository: RecordForwardRouteRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordForwardRouteRepository, rmsRMQClient);
	}
}
