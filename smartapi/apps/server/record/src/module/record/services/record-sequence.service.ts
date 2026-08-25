import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { QueryFailedError } from "typeorm";
import {
	RecordSequenceListQueryDto,
	UpdateRecordSequenceDto,
} from "../dtos/record-sequence.dto";
import { RecordSequenceRepository } from "../repositories/record-sequence.repository";

@Injectable()
export class RecordSequenceService {
	constructor(
		private readonly recordSequenceRepository: RecordSequenceRepository,
	) {}

	async list(
		user: TCurrentUser,
		unitId: string,
		query?: RecordSequenceListQueryDto,
	) {
		if (user.employee.unitId !== unitId) {
			throw new BadRequestException("user_not_in_current_unit");
		}
		return await this.recordSequenceRepository.findByFilters(unitId, query);
	}

	async update(
		user: TCurrentUser,
		recordSequenceId: string,
		payload: UpdateRecordSequenceDto,
	) {
		const sequence =
			await this.recordSequenceRepository.findById(recordSequenceId);

		if (!sequence) {
			throw new NotFoundException("record_sequence_not_found");
		}

		if (user.employee.unitId !== sequence.unitId) {
			throw new BadRequestException("user_not_in_current_unit");
		}
		if (sequence.count >= payload.count) {
			throw new BadRequestException(
				"record_sequence_count_must_be_greater_than_current_count",
			);
		}

		try {
			await this.recordSequenceRepository.updateCount(
				recordSequenceId,
				payload.count,
			);
		} catch (error) {
			if (error instanceof QueryFailedError) {
				throw new BadRequestException("record_sequence_count_conflict");
			}
			throw error;
		}

		return await this.recordSequenceRepository.findByIdAfterUpdate(
			recordSequenceId,
		);
	}
}
