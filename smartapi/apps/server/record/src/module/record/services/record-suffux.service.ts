import { Inject, Injectable } from "@nestjs/common";
import { RecordSuffix } from "@/so/entities/record/record/record-suffix.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { RecordSuffixRepository } from "../repositories/record-suffix.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";

@Injectable()
export class RecordSuffixService extends TExtraCrudService<RecordSuffix> {
	constructor(
		private readonly recordSuffixRepository: RecordSuffixRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordSuffixRepository, rmsRMQClient);
	}

	async findAllWithKeys(
		unitId: string,
		isForCC: boolean,
		recordTypeKey: ERecordType,
		query: QueryParamsDto<RecordSuffix>,
	) {
		return await this.recordSuffixRepository.findAllWithKey(
			unitId,
			isForCC,
			recordTypeKey,
			query,
		);
	}
}
