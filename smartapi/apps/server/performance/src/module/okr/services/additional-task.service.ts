import { AdditionalTask } from "@/so/entities/performance/okr/additional-task.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { AdditionalTaskParamsDto } from "../dtos/request/additional-task.dto";
import { AdditionalTaskRepository } from "../repositories/additional-task.repository";
import { OkrDashboardCacheService } from "./okr-dashboard-cache.service";

@Injectable()
export class AdditionalTaskService extends TExtraCrudService<AdditionalTask> {
	constructor(
		private readonly additionalTaskRepository: AdditionalTaskRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly okrDashboardCacheService: OkrDashboardCacheService,
	) {
		super(additionalTaskRepository, rmsRMQClient);
	}

	private invalidateDashboardCache() {
		this.okrDashboardCacheService.clear();
	}

	async create(itemData: any, user: TCurrentUser) {
		const result = await super.create(itemData, user);
		this.invalidateDashboardCache();
		return result;
	}

	async update(id: string, itemData: any, user: TCurrentUser) {
		const result = await super.update(id, itemData, user);
		this.invalidateDashboardCache();
		return result;
	}

	async delete(id: string, user: TCurrentUser) {
		const result = await super.delete(id, user);
		this.invalidateDashboardCache();
		return result;
	}

	async findMine(
		planYearId: string,
		query: AdditionalTaskParamsDto,
		user: TCurrentUser,
	) {
		query.participantId = user.employee.position.employeePositionId;
		return await this.additionalTaskRepository.findAll(planYearId, query);
	}
}
