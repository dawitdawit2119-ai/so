import { Inject, Injectable } from "@nestjs/common";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordPrefixRepository } from "../repositories/record-prefix.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import {
	RecordPrefixDto,
	RecordPrefixQueryParamDto,
} from "../dtos/record-prefix.dto";
import { RecordSequenceRepository } from "../repositories/record-sequence.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { convertToEthiopianDate } from "@/so/utils/date-convertor";

@Injectable()
export class RecordPrefixService extends TExtraCrudService<RecordPrefix> {
	constructor(
		private readonly recordPrefixRepository: RecordPrefixRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly recordSequenceRepository: RecordSequenceRepository,
	) {
		super(recordPrefixRepository, rmsRMQClient);
	}

	async create(itemData: RecordPrefixDto, user: TCurrentUser) {
		const { count, ...prefixData } = itemData;
		const prefix = (await super.create(prefixData, user)) as RecordPrefix;

		const [currentYear] = await convertToEthiopianDate(Date.now());

		await this.recordSequenceRepository.createOne({
			recordPrefixId: prefix.id,
			unitId: prefix.unitId,
			year: currentYear,
			count: count ?? 1,
		});

		return prefix;
	}

	async findAllWithKeys(
		unitId: string,
		isForCC?: boolean,
		recordTypeKey?: ERecordType,
		query?: RecordPrefixQueryParamDto,
	) {
		return await this.recordPrefixRepository.findAllWithKey(
			unitId,
			isForCC,
			recordTypeKey,
			query,
		);
	}

	async findAllWithTags(
		unitId: string,
		recordTagId?: string,
		query?: RecordPrefixQueryParamDto,
	) {
		return await this.recordPrefixRepository.findAllWithTags(
			unitId,
			recordTagId,
			query,
		);
	}

	async findAllWithKeyByPosition(
		unitId: string,
		isForCC?: boolean,
		recordTypeKey?: ERecordType,
		query?: RecordPrefixQueryParamDto,
	) {
		return await this.recordPrefixRepository.findAllWithKeyByPosition(
			unitId,
			isForCC,
			recordTypeKey,
			query,
		);
	}
}
