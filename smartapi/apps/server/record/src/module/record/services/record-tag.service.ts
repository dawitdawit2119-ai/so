import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { RecordTagRepository } from "../repositories/record-tag.repository";
import { RecordTag } from "@/so/entities/record/record/record-tag.entity";

@Injectable()
export class RecordTagService extends TExtraCrudService<RecordTag> {
	constructor(
		private readonly recordTagRepository: RecordTagRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordTagRepository, rmsRMQClient);
	}
}
