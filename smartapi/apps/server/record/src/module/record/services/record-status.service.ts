import { Injectable } from "@nestjs/common";
import { RecordStatusRepository } from "../repositories/record-status.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { RecordStatus } from "@/so/entities/record/record/record-status.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class RecordStatusService {
	constructor(
		private readonly recordStatusRepository: RecordStatusRepository,
	) {}

	async findAll(query: QueryParamsDto<RecordStatus>, user?: TCurrentUser) {
		return await this.recordStatusRepository.findAll(query);
	}
}
