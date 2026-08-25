import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Vision } from "@/so/entities/chronicle/cms/vision.entity";
import { VisionRepository } from "../repositories/vision.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { VisionParams } from "../dtos/vision.dto";

@Injectable()
export class VisionService extends TExtraCrudService<Vision> {
	constructor(
		private readonly visionRepository: VisionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(visionRepository, rmsRMQClient);
	}

	async findAllVision(
		parentId: string,
		query: QueryParamsDto<Vision>,
		visionParams: VisionParams,
	) {
		return await this.visionRepository.findAllVision(
			parentId,
			query,
			visionParams,
		);
	}
}
