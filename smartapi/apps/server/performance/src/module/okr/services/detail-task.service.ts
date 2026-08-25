import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { DetailTaskRepository } from "../repositories/detail-task.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { DetailTaskParamsDto } from "../dtos/request/detail-task.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { toDetailTaskResponseDto } from "../dtos/mappers/detail-task-response.mapper";

@Injectable()
export class DetailTaskService extends TExtraCrudService<DetailTask> {
	constructor(
		private readonly detailTaskRepository: DetailTaskRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(detailTaskRepository, rmsRMQClient);
	}

	async findAll(planYearId: string, query: DetailTaskParamsDto) {
		const result = await this.detailTaskRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toDetailTaskResponseDto(item)),
		} as unknown as Awaited<
			ReturnType<TExtraCrudService<DetailTask>["findAll"]>
		>;
	}

	async findOne(id: string) {
		const item = await this.detailTaskRepository.findOne(id);
		return item
			? (toDetailTaskResponseDto(item) as unknown as DetailTask)
			: item;
	}

	async findMine(
		planYearId: string,
		query: DetailTaskParamsDto,
		user: TCurrentUser,
	) {
		query.participantId = user.employee.position.employeePositionId;
		const result = await this.detailTaskRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toDetailTaskResponseDto(item)),
		} as unknown as Awaited<
			ReturnType<TExtraCrudService<DetailTask>["findAll"]>
		>;
	}
}
