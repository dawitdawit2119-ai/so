import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { RecordStatus } from "@/so/entities/record/record/record-status.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class RecordStatusRepository {
	constructor(
		@InjectRepository(RecordStatus)
		private readonly recordStatusRepository: Repository<RecordStatus>,
	) {}

	async findAll(query: QueryParamsDto<RecordStatus>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.recordStatusRepository.findAndCount({
			...options,
		});

		return {
			count,
			items,
		};
	}
}
