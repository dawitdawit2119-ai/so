import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ResearcherBookingAssetRepository } from "../repositories/researcher-booking-asset.repository";
import { ResearcherBookingAsset } from "@/so/entities/ticketing/researcher-booking-asset.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class ResearcherBookingAssetService extends TExtraCrudService<ResearcherBookingAsset> {
	constructor(
		private readonly researcherBookingAssetRepository: ResearcherBookingAssetRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(researcherBookingAssetRepository, rmsRMQClient);
	}
}
