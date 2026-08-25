import { BadRequestException, Injectable } from "@nestjs/common";
import { SubtaskRepository } from "../repositories/subtask.repository";
import {
	SubtaskParamsDto,
	SubtaskRequestDto,
} from "../dtos/request/subtask.dto";
import { toSubtaskResponseDto } from "../dtos/mappers/subtask-response.mapper";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { SubtaskResponseDto } from "../dtos/response/subtask.dto";

@Injectable()
export class SubtaskService {
	constructor(private readonly subtaskRepository: SubtaskRepository) {}

	async findAll(detailTaskId: string, query: SubtaskParamsDto) {
		const result = await this.subtaskRepository.findAll(detailTaskId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toSubtaskResponseDto(item)),
		};
	}

	async findOne(id: string): Promise<SubtaskResponseDto | null> {
		const item = await this.subtaskRepository.findOne(id);
		return item ? toSubtaskResponseDto(item) : null;
	}

	async create(
		itemData: SubtaskRequestDto,
		user: TCurrentUser,
	): Promise<SubtaskResponseDto> {
		if (!user?.employee?.position?.employeePositionId) {
			throw new BadRequestException("Current employee position is required");
		}
		itemData.createdById = user.employee.position.employeePositionId;
		const item = await this.subtaskRepository.create(itemData);
		return toSubtaskResponseDto(item);
	}

	async update(
		id: string,
		itemData: SubtaskRequestDto,
		user: TCurrentUser,
	): Promise<SubtaskResponseDto> {
		if (!user?.employee?.position?.employeePositionId) {
			throw new BadRequestException("Current employee position is required");
		}
		itemData.updatedById = user.employee.position.employeePositionId;
		const item = await this.subtaskRepository.update(id, itemData);
		return toSubtaskResponseDto(item);
	}

	async delete(id: string) {
		return await this.subtaskRepository.delete(id);
	}
}
