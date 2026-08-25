import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { RecordSuffix } from "@/so/entities/record/record/record-suffix.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class RecordSuffixRepository extends TExtraCrudRepository<RecordSuffix> {
	constructor(
		@InjectRepository(RecordSuffix)
		private readonly recordSuffixRepository: Repository<RecordSuffix>,
	) {
		super(recordSuffixRepository, "unitId");
	}

	async findAllWithKey(
		unitId: string,
		isForCC: boolean,
		recordTypeKey: ERecordType,
		query?: QueryParamsDto<RecordSuffix>,
	): Promise<{ count: number; items: RecordSuffix[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.recordSuffixRepository.findAndCount({
			where: {
				unitId,
				recordTypeKey,
				isForCC,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
