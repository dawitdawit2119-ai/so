import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { GoalRepository } from "../repositories/goal.repository";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import { GoalParamsDto } from "../dtos/request/goal.dto";
import { toGoalResponseDto } from "../dtos/mappers/goal-response.mapper";

@Injectable()
export class GoalService extends TExtraCrudService<Goal> {
	constructor(
		private readonly goalRepository: GoalRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(goalRepository, rmsRMQClient);
	}

	async create(itemData: Goal, user: TCurrentUser) {
		itemData.positionId = user.employee.position.id;
		const resp = await this.goalRepository.create(itemData);
		const auditItems: CreateAuditCommand[] = [];

		return resp;
	}

	async findAll(planYearId: string, query: GoalParamsDto) {
		const result = await this.goalRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toGoalResponseDto(item)),
		} as unknown as Awaited<ReturnType<TExtraCrudService<Goal>["findAll"]>>;
	}

	async findOne(id: string) {
		const item = await this.goalRepository.findOne(id);
		return item ? (toGoalResponseDto(item) as unknown as Goal) : item;
	}

	async findMine(planYearId: string, query: GoalParamsDto, user: TCurrentUser) {
		query.positionId = user.employee.position.id;
		const result = await this.goalRepository.findAll(planYearId, query);
		return {
			count: result.count,
			items: result.items.map((item) => toGoalResponseDto(item)),
		} as unknown as Awaited<ReturnType<TExtraCrudService<Goal>["findAll"]>>;
	}

	async printMyPlan(
		planYearId: string,
		query: GoalParamsDto,
		user: TCurrentUser,
	) {
		return await this.goalRepository.printMyPlan(
			planYearId,
			user.employee.position.employeePositionId,
		);
	}
}
