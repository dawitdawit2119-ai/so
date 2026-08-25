import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { AssetClassificationRepository } from "../repositories/asset-classification.repository";
import { AssetClassification } from "@/so/entities/ticketing/asset-classification.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class AssetClassificationService extends TEntityCrudService<AssetClassification> {
	constructor(
		private readonly assetClassificationRepository: AssetClassificationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(assetClassificationRepository, rmsRMQClient);
	}
}
