import { Inject, Injectable } from "@nestjs/common";
import { RecordCommonRemarkRepository } from "../repositories/record-common-remarks.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { RecordCommonRemark } from "@/so/entities/record/record/record-common-remark.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class RecordCommonRemarkService extends TExtraCrudService<RecordCommonRemark> {
	constructor(
		private readonly recordCommonRemarkRepository: RecordCommonRemarkRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordCommonRemarkRepository, rmsRMQClient);
	}
}
