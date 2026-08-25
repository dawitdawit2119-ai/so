import { DefaultPosition } from "@/so/entities/iam/organization-structure/default-position.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { DefaultPositionBulkUpdateDto } from "../dtos/default-position.dto";
import { DefaultPositionRepository } from "../repositories/default-position.repository";

@Injectable()
export class DefaultPositionService extends TExtraCrudService<DefaultPosition> {
	constructor(
		private readonly defaultPositionRepository: DefaultPositionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(defaultPositionRepository, rmsRMQClient);
	}

	async bulkUpdate(payload: DefaultPositionBulkUpdateDto) {
		return await this.defaultPositionRepository.bulkUpdate(payload);
	}

	async getHierarchy(defaultUnitId: string) {
		return await this.defaultPositionRepository.getHierarchy(defaultUnitId);
	}
}
