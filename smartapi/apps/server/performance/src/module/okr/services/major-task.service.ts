import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { MajorTaskRepository } from "../repositories/major-task.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { MajorTaskParamsDto } from "../dtos/request/major-task.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { toMajorTaskResponseDto } from "../dtos/mappers/major-task-response.mapper";

@Injectable()
export class MajorTaskService extends TExtraCrudService<MajorTask> {
	constructor(
		private readonly majorTaskRepository: MajorTaskRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(majorTaskRepository, rmsRMQClient);
	}

	async findAll(planYearId: string, query: MajorTaskParamsDto) {
		const result = await this.majorTaskRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toMajorTaskResponseDto(item)),
		} as unknown as Awaited<
			ReturnType<TExtraCrudService<MajorTask>["findAll"]>
		>;
	}

	async findOne(id: string) {
		const item = await this.majorTaskRepository.findOne(id);
		return item ? (toMajorTaskResponseDto(item) as unknown as MajorTask) : item;
	}

	async create(itemData: any, user: TCurrentUser) {
		const created = await this.majorTaskRepository.create(itemData);
		const item = await this.majorTaskRepository.findOne(created.id);
		return item
			? (toMajorTaskResponseDto(item) as unknown as MajorTask)
			: created;
	}

	async update(id: string, itemData: any, _user: TCurrentUser) {
		const item = await this.majorTaskRepository.update(id, itemData);
		return item ? (toMajorTaskResponseDto(item) as unknown as MajorTask) : item;
	}

	async findMine(
		planYearId: string,
		query: MajorTaskParamsDto,
		user: TCurrentUser,
	) {
		query.participantId = user.employee.position.id;
		const result = await this.majorTaskRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toMajorTaskResponseDto(item)),
		} as unknown as Awaited<
			ReturnType<TExtraCrudService<MajorTask>["findAll"]>
		>;
	}
}
