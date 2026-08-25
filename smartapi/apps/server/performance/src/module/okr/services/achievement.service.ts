import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable, BadRequestException } from "@nestjs/common";
import { AchievementRepository } from "../repositories/achievement.repository";
import { OkrDashboardCacheService } from "./okr-dashboard-cache.service";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import { AchievementRequestDto } from "../dtos/request/achievement.dto";
import { AchievementRejectDto } from "../dtos/request/achievement-reject.dto";
import {
	assertAchievementEditableBySubmitter,
	assertAchievementOwnedBySubmitter,
} from "../utils/achievement-approval.util";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class AchievementService extends TExtraCrudService<Achievement> {
	constructor(
		private readonly achievementRepository: AchievementRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly okrDashboardCacheService: OkrDashboardCacheService,
	) {
		super(achievementRepository, rmsRMQClient);
	}

	private invalidateDashboardCache() {
		this.okrDashboardCacheService.clear();
	}

	async create(itemData: AchievementRequestDto, user: TCurrentUser) {
		const resp = await this.achievementRepository.create({
			...itemData,
			employeePositionId: user.employee.position.employeePositionId,
		});
		const auditItems: CreateAuditCommand[] = [];

		this.invalidateDashboardCache();

		return resp;
	}

	async update(
		id: string,
		itemData: AchievementRequestDto,
		user: TCurrentUser,
	) {
		const oldItem = await this.achievementRepository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}

		assertAchievementEditableBySubmitter(
			oldItem,
			user.employee.position.employeePositionId,
		);

		const result = await this.achievementRepository.updateWithRollup(
			id,
			itemData,
		);
		this.invalidateDashboardCache();
		return result;
	}

	async delete(id: string, user: TCurrentUser) {
		const oldItem = await this.achievementRepository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}

		assertAchievementOwnedBySubmitter(
			oldItem,
			user.employee.position.employeePositionId,
		);

		const result = await this.achievementRepository.deleteWithRollup(id);
		this.invalidateDashboardCache();
		return result;
	}

	async approve(id: string, user: TCurrentUser) {
		const result = await this.achievementRepository.approve(
			id,
			user.employee.position.id,
			user.employee.position.employeePositionId,
		);
		this.invalidateDashboardCache();
		return result;
	}

	async reject(id: string, body: AchievementRejectDto, user: TCurrentUser) {
		const result = await this.achievementRepository.reject(
			id,
			user.employee.position.id,
			user.employee.position.employeePositionId,
			body.rejectionRemark,
		);
		this.invalidateDashboardCache();
		return result;
	}

	async findPendingForApprover(
		planYearId: string,
		query: QueryParamsDto<Achievement>,
		user: TCurrentUser,
	) {
		return this.achievementRepository.findPendingForApprover(
			planYearId,
			user.employee.position.id,
			query,
		);
	}
}
