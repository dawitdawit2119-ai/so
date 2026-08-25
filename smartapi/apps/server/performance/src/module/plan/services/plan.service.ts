import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { PlanRepository } from "../repositories/plan.repository";
import { PlanParamsDto, PlanRequestDto } from "../dtos/request/plan.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EPlanFor } from "@/so/utils/enums/performance/plan.enum";
import { PlanYearRepository } from "../repositories/plan-year.repository";
import { UpdateResult } from "typeorm";

@Injectable()
export class PlanService extends TExtraCrudService<Plan> {
	constructor(
		private readonly planRepository: PlanRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		public readonly planYearRepository: PlanYearRepository,
	) {
		super(planRepository, rmsRMQClient);
	}

	async create(itemData: PlanRequestDto, user: TCurrentUser) {
		if (itemData.planFor == EPlanFor.SELF) {
			itemData.employeePositionId = user.employee.position.employeePositionId;
		}
		const planYear = await this.planYearRepository.findOne(itemData.planYearId);
		if (!planYear) {
			throw new BadRequestException("Plan year not found");
		}
		if (itemData.parentPlanId) {
			const parentPlan = await this.planRepository.findOne(
				itemData.parentPlanId,
			);
			if (!parentPlan) {
				throw new BadRequestException("Parent plan not found");
			}
			itemData.parentPlanId = parentPlan.id;
			itemData.year = itemData.year || parentPlan.year;
			itemData.quarter = itemData.quarter || parentPlan.quarter;
			itemData.month = itemData.month || parentPlan.month;
			itemData.week = itemData.week || parentPlan.week;
			itemData.day = itemData.day || parentPlan.day;
		}
		itemData.planYearId = planYear.id;
		itemData.year = planYear.year;
		return await super.create(itemData, user);
	}

	async minePlans(query: PlanParamsDto, user: TCurrentUser) {
		return await this.planRepository.findMinePlans(user.employee.position.id, {
			...query,
			teamLeaderId: user.employee.position.employeePositionId,
			employeePositionId: user.employee.position.employeePositionId,
		});
	}

	async findSectorPlans(
		planYearId: string,
		query: PlanParamsDto,
		user: TCurrentUser,
	) {
		query.organizationId = user.employee.organizationId;
		return await this.planRepository.findSectorPlans(planYearId, query);
	}

	async findSubPlans(
		parentId: string,
		query: PlanParamsDto,
		user: TCurrentUser,
	) {
		return await this.planRepository.findSubPlans(parentId, query);
	}

	async findTeamSubPlans(
		parentPlanId: string,
		query: PlanParamsDto,
		user: TCurrentUser,
	) {
		return await this.planRepository.findTeamSubPlans(parentPlanId, query);
	}

	async findMineSubPlans(
		parentPlanId: string,
		query: PlanParamsDto,
		user: TCurrentUser,
	) {
		return await this.planRepository.findMineSubPlans(parentPlanId, {
			...query,
			employeePositionId: user.employee.position.employeePositionId,
		});
	}

	async approvePlan(id: string, user: TCurrentUser) {
		return await this.planRepository.approvePlan(id, user);
	}

	async approveSubPlan(id: string, user: TCurrentUser): Promise<UpdateResult> {
		return await this.planRepository.approveSubPlan(id, user);
	}

	async rejectPlan(id: string, user: TCurrentUser) {
		return await this.planRepository.rejectPlan(id, user);
	}

	async rejectSubPlan(id: string, user: TCurrentUser): Promise<UpdateResult> {
		return await this.planRepository.rejectSubPlan(id, user);
	}

	async sentPlan(id: string, user: TCurrentUser) {
		return await this.planRepository.sentPlan(id, user);
	}

	async sentSubPlan(id: string, user: TCurrentUser): Promise<UpdateResult> {
		return await this.planRepository.sentSubPlan(id, user);
	}
}
