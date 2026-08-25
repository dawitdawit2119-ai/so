import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";
import { DataSource, Not } from "typeorm";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import {
	getEthiopianMonthAndWeek,
	getEthiopianRange,
} from "@/so/utils/date-convertor";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import {
	EPlanFor,
	EPlanTimeframe,
} from "@/so/utils/enums/performance/plan.enum";
import { EmployeePlanParamsDto } from "../dtos/request/employee-plan.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { PlanRepository } from "./plan.repository";

@Injectable()
export class EmployeePlanRepository extends TExtraCrudRepository<EmployeePlan> {
	constructor(
		@InjectRepository(EmployeePlan)
		private readonly employeePlanRepo: Repository<EmployeePlan>,
		private readonly dataSource: DataSource,
		private readonly planRepository: PlanRepository,
	) {
		super(employeePlanRepo, "planId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<EmployeePlan>,
		manager?: EntityManager,
	): Promise<{ count: number; items: EmployeePlan[] }> {
		const repo = manager
			? manager.getRepository<EmployeePlan>(EmployeePlan)
			: this.employeePlanRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				planId: parentId,
			} as any,
			...options,
			relations: {
				plan: true,
				service: true,
			},
			select: {
				plan: {
					name: true,
					weight: true,
				},
				service: {
					name: true,
				},
			},
		});

		return {
			count,
			items,
		};
	}

	async create(
		itemData: EmployeePlan,
		manager?: EntityManager,
		user?: TCurrentUser,
	) {
		if (itemData.parentEmployeePlanId) {
			const employeePlan = await this.dataSource
				.getRepository(EmployeePlan)
				.findOne({
					where: { id: itemData.parentEmployeePlanId },
				});
			if (!employeePlan) {
				throw new BadRequestException("Parent employee plan not found");
			}
			itemData.planId = employeePlan.planId;
			itemData.month = employeePlan.month;
			itemData.serviceId = employeePlan.serviceId;
			const totalQuantity = await this.dataSource
				.getRepository(EmployeePlan)
				.sum("expectedQuantity", {
					parentEmployeePlanId: itemData.parentEmployeePlanId,
				});
			if (
				totalQuantity + itemData.expectedQuantity >
				employeePlan.expectedQuantity
			) {
				throw new BadRequestException("Total quantity exceeds parent quantity");
			}
		}

		const plan = await this.dataSource.getRepository(Plan).findOne({
			where: { id: itemData.planId },
		});

		if (!plan) {
			throw new BadRequestException("Plan not found");
		}

		const hasExistingPlan = await this.dataSource.getRepository(Plan).exists({
			where: {
				parentPlanId: itemData.planId,
			},
		});

		if (hasExistingPlan) {
			throw new BadRequestException(
				"This plan contains child plans. Employee plans must be added to the child plans instead.",
			);
		}

		if (plan.planFor === EPlanFor.SELF) {
			itemData.employeePositionId = user.employee.position.employeePositionId;
		}

		const planYear = await this.dataSource.getRepository(PlanYear).findOne({
			where: { id: plan.planYearId },
		});

		const { ethiopian, gregorian } = await getEthiopianRange(
			itemData.timeframe,
			{
				ethYear: planYear.year,
				ethMonth: itemData.month,
				ethWeek: itemData.week,
			},
		);

		if (itemData.timeframe === EPlanTimeframe.WEEKLY) {
			itemData.numberOfWeek = 1;
		}
		if (itemData.timeframe === EPlanTimeframe.MONTHLY) {
			const { year, month, week } = await getEthiopianMonthAndWeek(
				gregorian.end.getTime(),
			);
			itemData.numberOfWeek = week;
		}

		const repo = manager
			? manager.getRepository(EmployeePlan)
			: this.employeePlanRepo;
		const item = repo.create({
			...itemData,
			startDate: gregorian.start,
			endDate: gregorian.end,
			amharicStartDate: ethiopian.start,
			amharicEndDate: ethiopian.end,
			year: planYear.year,
			numberOfWeek: itemData.numberOfWeek,
			unitId: plan.unitId,
		});
		await this.planRepository.updatePlanBasedOnExecution(itemData.planId);
		await repo.insert(item);
		return item;
	}

	async update(id: string, itemData: any, manager?: EntityManager) {
		if (itemData.parentEmployeePlanId) {
			const employeePlan = await this.dataSource
				.getRepository(EmployeePlan)
				.findOne({
					where: { id: itemData.parentEmployeePlanId },
				});
			if (!employeePlan) {
				throw new BadRequestException("Parent employee plan not found");
			}
			itemData.planId = employeePlan.planId;
			itemData.month = employeePlan.month;
			itemData.serviceId = employeePlan.serviceId;
			const totalQuantity = await this.dataSource
				.getRepository(EmployeePlan)
				.sum("expectedQuantity", {
					parentEmployeePlanId: itemData.parentEmployeePlanId,
					id: Not(id),
				});
			if (
				totalQuantity + itemData.expectedQuantity >
				employeePlan.expectedQuantity
			) {
				throw new BadRequestException("Total quantity exceeds parent quantity");
			}
		}
		const repo = manager
			? manager.getRepository(EmployeePlan)
			: this.employeePlanRepo;
		const item: any = repo.create(itemData);
		await repo.update(id, item);
		await this.planRepository.updateProgress(id);
		return item;
	}

	async findPlanEmployeePlans(
		planId: string,
		query?: QueryParamsDto<EmployeePosition>,
	) {
		const plan = await this.dataSource.getRepository(Plan).findOne({
			where: { id: planId },
		});

		if (!plan) {
			throw new BadRequestException("Plan not found");
		}

		const qb = this.dataSource
			.getRepository(EmployeePosition)
			.createQueryBuilder("employeePosition")
			.leftJoin("employeePosition.position", "position")
			.leftJoin("position.positionServices", "positionServices")
			.leftJoin("positionServices.service", "service")
			.leftJoin("employeePosition.employee", "employee")
			.leftJoin(
				"employeePosition.employeePlans",
				"employeePlan",
				"employeePlan.planId = :planId AND employeePlan.timeframe = :tf AND employeePlan.serviceId = service.id",
				{ planId, tf: EPlanTimeframe.MONTHLY },
			)
			.where("position.parentPositionId = :pt", {
				pt: plan.positionId,
			})
			.andWhere("employeePosition.isCurrent = true");

		const countQb = qb
			.clone()
			.select("COUNT(DISTINCT (employeePosition.id, service.id))", "cnt");
		const { cnt } = await countQb.getRawOne();
		const count = Number(cnt);

		qb.select("employeePosition")
			.addSelect("employee")
			.addSelect("service")
			.addSelect("COUNT(employeePlan.id)", "no_of_employee_plans")
			.addSelect("SUM(employeePlan.expectedQuantity)", "total_quantity");

		const months = [
			"sep",
			"oct",
			"nov",
			"dec",
			"jan",
			"feb",
			"mar",
			"apr",
			"may",
			"jun",
			"jul",
			"aug",
		];

		months.forEach((m, index) => {
			const monthNumber = index + 1;

			qb.addSelect(
				`SUM(CASE WHEN employeePlan.month = ${monthNumber} THEN employeePlan.expectedQuantity ELSE 0 END)`,
				`planned_${m}`,
			)
				.addSelect(
					`SUM(CASE WHEN employeePlan.month = ${monthNumber} THEN employeePlan.currentQuantity ELSE 0 END)`,
					`current_${m}`,
				)
				.addSelect(
					`MAX(CASE WHEN "employeePlan"."month" = ${monthNumber} THEN "employeePlan"."id"::text ELSE NULL END)`,
					`id_${m}`,
				);
		});

		qb.groupBy("employeePosition.id")
			.addGroupBy("employee.id")
			.addGroupBy("service.id");

		const { raw } = await applyPagination(qb, query).getRawAndEntities();

		const items = raw.map((r, idx) => {
			const base = raw[idx];

			const monthData: any = {};

			months.forEach((m) => {
				monthData[m] = {
					employeePlanId: r[`id_${m}`],
					planned: Number(r[`planned_${m}`]),
					current: Number(r[`current_${m}`]),
				};
			});

			return {
				...base,
				months: monthData,
			};
		});

		return { count, items };
	}

	async getWeeklyPlans(
		parentEmployeePlanId: string,
		query?: QueryParamsDto<EmployeePlan>,
	) {
		const weeklyAggregates = await this.dataSource
			.getRepository(EmployeePlan)
			.createQueryBuilder("weekPlan")
			.select("weekPlan.id", "id")
			.addSelect("weekPlan.month", "month")
			.addSelect("weekPlan.week", "week")
			.addSelect("weekPlan.expectedQuantity", "expectedQuantity")
			.where("weekPlan.timeframe = 'weekly'")
			.andWhere("weekPlan.parentEmployeePlanId = :parentEmployeePlanId", {
				parentEmployeePlanId,
			})
			.orderBy("weekPlan.month")
			.addOrderBy("weekPlan.week")
			.getRawMany();

		const weeklyMap = weeklyAggregates.reduce(
			(acc, w) => {
				if (!acc[w.month]) {
					acc[w.month] = {
						week_1: { id: null, quantity: 0 },
						week_2: { id: null, quantity: 0 },
						week_3: { id: null, quantity: 0 },
						week_4: { id: null, quantity: 0 },
						week_5: { id: null, quantity: 0 },
					};
				}

				const weekKey = `week_${w.week}`;
				if (acc[w.month][weekKey]) {
					acc[w.month][weekKey] = {
						id: w.id,
						quantity: Number(w.expectedQuantity),
					};
				}
				return acc;
			},
			{} as Record<
				number,
				{
					week_1: { id: string; quantity: number };
					week_2: { id: string; quantity: number };
					week_3: { id: string; quantity: number };
					week_4: { id: string; quantity: number };
					week_5: { id: string; quantity: number };
				}
			>,
		);

		return weeklyMap;
	}

	async getMineEmployeePlan(query: EmployeePlanParamsDto) {
		const {
			timeframe = undefined,
			employeePositionId = undefined,
			planId = undefined,
			parentEmployeePlanId = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};
		const [items, count] = await this.employeePlanRepo.findAndCount({
			where: {
				timeframe,
				employeePositionId,
				parentEmployeePlanId,
				planId,
			},
			...options,
			relations: {
				plan: true,
				service: true,
			},
			select: {
				plan: {
					name: true,
					weight: true,
				},
				service: {
					name: true,
				},
			},
		});

		return {
			count,
			items,
		};
	}

	getCurrentEmployeePlan(employeePositionId: string) {
		return this.dataSource.getRepository(EmployeePlan).findOne({
			where: {
				employeePositionId,
			},
		});
	}
}
