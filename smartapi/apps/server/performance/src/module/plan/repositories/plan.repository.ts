import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import {
	EntityManager,
	Repository,
	DataSource,
	IsNull,
	Brackets,
	UpdateResult,
} from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { PlanParamsDto, PlanRequestDto } from "../dtos/request/plan.dto";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import {
	getEthiopianRange,
	formatEthiopianDateAmharic,
} from "@/so/utils/date-convertor";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import {
	EPlanFor,
	EPlanStatus,
	EPlanTimeframe,
	EPlanType,
} from "@/so/utils/enums/performance/plan.enum";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { PlanTeam } from "@/so/entities/performance/plan/plan-team.entity";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";

@Injectable()
export class PlanRepository extends TExtraCrudRepository<Plan> {
	constructor(
		@InjectRepository(Plan)
		private readonly planRepository: Repository<Plan>,
		private readonly dataSource: DataSource,
	) {
		super(planRepository, "positionId");
	}

	async calculatePlanDates(input: {
		timeframe: string;
		year: number;
		quarter?: number;
		month?: number;
		week?: number;
		day?: number;
		minDate: Date;
		maxDate: Date;
	}) {
		const { timeframe, year, quarter, month, week, day, minDate, maxDate } =
			input;

		let startDate: Date;
		let endDate: Date;
		let amharicStartDate: string;
		let amharicEndDate: string;

		if (timeframe === "yearly") {
			const range = await getEthiopianRange(EPlanTimeframe.YEARLY, {
				ethYear: year,
			});
			startDate = range.gregorian.start;
			endDate = range.gregorian.end;
			amharicStartDate = range.ethiopian.start;
			amharicEndDate = range.ethiopian.end;
		} else if (timeframe === "quarterly") {
			if (!quarter) throw new BadRequestException("Quarter is required");
			const range = await getEthiopianRange(EPlanTimeframe.QUARTERLY, {
				ethYear: year,
				ethQuarter: quarter,
			});
			startDate = range.gregorian.start;
			endDate = range.gregorian.end;
			amharicStartDate = range.ethiopian.start;
			amharicEndDate = range.ethiopian.end;
		} else if (timeframe === "monthly") {
			if (!month) throw new BadRequestException("Month is required");
			const range = await getEthiopianRange(EPlanTimeframe.MONTHLY, {
				ethYear: year,
				ethMonth: month,
			});
			startDate = range.gregorian.start;
			endDate = range.gregorian.end;
			amharicStartDate = range.ethiopian.start;
			amharicEndDate = range.ethiopian.end;
		} else if (timeframe === "weekly") {
			if (!week || !month) {
				throw new BadRequestException("Month and week are required");
			}
			const range = await getEthiopianRange(EPlanTimeframe.WEEKLY, {
				ethYear: year,
				ethMonth: month,
				ethWeek: week,
			});
			startDate = range.gregorian.start;
			endDate = range.gregorian.end;
			amharicStartDate = range.ethiopian.start;
			amharicEndDate = range.ethiopian.end;
		} else if (timeframe === "daily") {
			if (!month || !day)
				throw new BadRequestException("Month and day required");
			const range = await getEthiopianRange(EPlanTimeframe.DAILY, {
				ethYear: year,
				ethMonth: month,
				ethDay: day,
			});
			startDate = range.gregorian.start;
			endDate = range.gregorian.end;
			amharicStartDate = range.ethiopian.start;
			amharicEndDate = range.ethiopian.end;
		} else {
			throw new BadRequestException("Invalid timeframe");
		}

		if (startDate < minDate) startDate = minDate;
		if (endDate > maxDate) endDate = maxDate;

		return {
			startDate: new Date(startDate),
			endDate: new Date(endDate),
			amharicStartDate,
			amharicEndDate,
		};
	}

	async create(itemData: Plan, manager?: EntityManager) {
		const planYear = await this.dataSource.getRepository(PlanYear).findOne({
			where: { id: itemData.planYearId },
		});
		if (itemData.planType === EPlanType.PERCENT) {
			const totalWeight = await this.planRepository.sum("weight", {
				planYearId: itemData.planYearId,
				parentPlanId: itemData.parentPlanId ? itemData.parentPlanId : IsNull(),
				planType: EPlanType.PERCENT,
			});
			if (totalWeight + itemData.weight > 100) {
				throw new BadRequestException("Total weight cannot exceed 100");
			}
		}
		const { startDate, endDate, amharicStartDate, amharicEndDate } =
			await this.calculatePlanDates({
				...itemData,
				year: planYear.year,
				minDate: planYear.startDate,
				maxDate: planYear.endDate,
			});
		const position = await this.dataSource.getRepository(Position).findOne({
			where: { id: itemData.positionId },
		});
		if (!position) throw new BadRequestException("Position not found");
		const repo = manager ? manager.getRepository(Plan) : this.planRepository;
		const items = repo.create({
			...itemData,
			startDate,
			endDate,
			amharicStartDate,
			amharicEndDate,
			status: itemData.parentPlanId ? EPlanStatus.DRAFT : EPlanStatus.ACCEPTED,
			unitId: position.unitId,
		});
		await repo.insert(items);
		if (itemData.parentPlanId) {
			await this.updatePlan(itemData.parentPlanId);
		}
		return items;
	}

	async findAll(
		positionId: string,
		query?: PlanParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Plan[] }> {
		const repo = manager
			? manager.getRepository<Plan>(this.planRepository.metadata.target)
			: this.planRepository;
		const {
			parentPlanId = undefined,
			planYearId = undefined,
			planFor = undefined,
			planTeamId = undefined,
			status = undefined,
			subPlanStatus = undefined,
			employeePositionId = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				parentPlanId,
				positionId,
				planYearId,
				planFor,
				planTeamId,
				status,
				subPlans: {
					status: subPlanStatus,
				},
				employeePositionId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findMinePlans(
		parentId: string,
		query?: PlanParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Plan[] }> {
		const repo = manager
			? manager.getRepository<Plan>(this.planRepository.metadata.target)
			: this.planRepository;
		const {
			parentPlanId = undefined,
			teamLeaderId = undefined,
			employeePositionId = undefined,
			planFor = undefined,
			planYearId = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: [
				{
					parentPlanId,
					positionId: parentId,
					// status: EPlanStatus.ACCEPTED,
					planFor,
					planYearId,
				},
				{
					parentPlanId,
					planTeam: {
						teamLeaderId,
					},
					// status: EPlanStatus.ACCEPTED,
					planFor,
					planYearId,
				},
				{
					employeePositionId,
					// status: EPlanStatus.ACCEPTED,
					planFor,
					planYearId,
				},
			],
			...options,
			relations: {
				planTeam: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async findSectorPlans(
		planYearId: string,
		query?: PlanParamsDto,
	): Promise<{
		count: number;
		items: Array<Position & { no_of_plans: number; total_weight: number }>;
	}> {
		const { parentPlanId, positionId, organizationId, unitId } = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const positionType = await this.dataSource
			.getRepository(PositionType)
			.findOne({
				where: { key: EPositionTypeKey.DEPUTY },
			});

		if (!positionType) return { count: 0, items: [] };

		const qb = this.dataSource
			.getRepository(Position)
			.createQueryBuilder("position")
			.leftJoin("position.plans", "plan", "plan.planYearId = :planYearId", {
				planYearId,
			})
			.where("position.positionTypeId = :pt", { pt: positionType.id });

		if (parentPlanId) {
			qb.andWhere("plan.parentPlanId = :parentPlanId", { parentPlanId });
		}

		if (positionId) {
			qb.andWhere("plan.positionId = :positionId", { positionId });
		}

		if (organizationId) {
			qb.andWhere("position.organizationId = :organizationId", {
				organizationId,
			});
		}

		if (unitId) {
			qb.andWhere("position.unitId = :unitId", { unitId });
		}

		const countQb = qb.clone().select("COUNT(DISTINCT position.id)", "cnt");
		const { cnt } = await countQb.getRawOne();
		const count = Number(cnt);

		qb.addSelect("COUNT(plan.id)", "no_of_plans");
		qb.addSelect("SUM(plan.weight)", "total_weight");

		qb.groupBy("position.id");

		if (options.order) {
			Object.entries(options.order).forEach(([field, direction]) => {
				qb.addOrderBy(`position.${field}`, direction as "ASC" | "DESC");
			});
		}

		const { entities, raw: items } = await applyPagination(
			qb,
			query,
		).getRawAndEntities();

		return { count, items };
	}

	async findSubPlans(
		planId: string,
		query?: PlanParamsDto,
	): Promise<{
		count: number;
		items: Array<Position & { no_of_plans: number; total_weight: number }>;
	}> {
		const { parentPlanId, positionId, organizationId, planYearId } =
			query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const plan = await this.planRepository.findOne({ where: { id: planId } });

		const qb = this.dataSource
			.getRepository(Position)
			.createQueryBuilder("position")
			.leftJoin(
				"position.plans",
				"plan",
				"plan.parentPlanId = :parentPlanId AND plan.planFor = :planFor AND plan.planYearId = :planYearId",
				{
					parentPlanId: planId,
					planFor: EPlanFor.POSITION,
					planYearId: plan.planYearId,
				},
			)
			.where("position.parentPositionId = :pt", { pt: plan.positionId });

		if (parentPlanId)
			qb.andWhere("plan.parentPlanId = :parentPlanId", { parentPlanId });

		if (positionId)
			qb.andWhere("plan.positionId = :positionId", { positionId });

		if (organizationId)
			qb.andWhere("position.organizationId = :organizationId", {
				organizationId,
			});

		if (planYearId)
			qb.andWhere("plan.planYearId = :planYearId", { planYearId });

		const countQb = qb.clone().select("COUNT(DISTINCT position.id)", "cnt");
		const { cnt } = await countQb.getRawOne();
		const count = Number(cnt);

		qb.addSelect("COUNT(plan.id)", "no_of_plans");
		qb.addSelect("SUM(plan.weight)", "total_weight");

		qb.groupBy("position.id");

		if (options.order) {
			Object.entries(options.order).forEach(([field, direction]) => {
				qb.addOrderBy(`position.${field}`, direction as "ASC" | "DESC");
			});
		}

		const { entities, raw: items } = await applyPagination(
			qb,
			query,
		).getRawAndEntities();

		return { count, items };
	}

	async findTeamSubPlans(
		planId: string,
		query?: PlanParamsDto,
	): Promise<{
		count: number;
		items: Array<PlanTeam & { no_of_plans: number; total_weight: number }>;
	}> {
		const { skip, take, order, positionId, planYearId } = query || {};

		const plan = await this.planRepository.findOne({ where: { id: planId } });

		const qb = this.dataSource
			.getRepository(PlanTeam)
			.createQueryBuilder("planTeam")
			.leftJoin(
				"planTeam.plans",
				"plan",
				"plan.parentPlanId = :parentPlanId AND plan.planFor = :planFor AND plan.planYearId = :planYearId",
				{
					parentPlanId: planId,
					planFor: EPlanFor.TEAM,
					planYearId: plan.planYearId,
				},
			)
			.where("planTeam.positionId = :positionId", {
				positionId: plan.positionId,
			});

		if (planYearId)
			qb.andWhere("plan.planYearId = :planYearId", { planYearId });

		const countQb = qb.clone().select("COUNT(DISTINCT planTeam.id)", "cnt");
		const { cnt } = await countQb.getRawOne();
		const count = Number(cnt);

		qb.addSelect("COUNT(plan.id)", "no_of_plans");
		qb.addSelect("SUM(plan.weight)", "total_weight");

		qb.groupBy("planTeam.id");

		const { entities, raw: items } = await applyPagination(
			qb,
			query,
		).getRawAndEntities();

		return { count, items };
	}

	async findMineSubPlans(planId: string, query?: PlanParamsDto) {
		const { planYearId, employeePositionId } = query || {};

		const plan = await this.planRepository.findOne({ where: { id: planId } });

		const qb = this.dataSource
			.getRepository(Plan)
			.createQueryBuilder("plan")
			.select("COALESCE(SUM(plan.weight), 0)", "total_weight")
			.addSelect("COALESCE(COUNT(plan.id), 0)", "no_of_plans")
			.where("plan.parentPlanId = :parentPlanId", { parentPlanId: planId })
			.andWhere("plan.planFor = :planFor", { planFor: EPlanFor.SELF })
			.andWhere("plan.planYearId = :planYearId", {
				planYearId: plan.planYearId,
			});

		if (planYearId) {
			qb.andWhere("plan.planYearId = :filterPlanYearId", {
				filterPlanYearId: planYearId,
			});
		}

		if (employeePositionId) {
			qb.andWhere("plan.employeePositionId = :employeePositionId", {
				employeePositionId,
			});
		}

		const stats = await qb.getRawOne();

		return {
			...plan,
			total_weight: Number(stats.total_weight),
			no_of_plans: Number(stats.no_of_plans),
		};
	}

	async approvePlan(id: string, user: TCurrentUser) {
		const plan = await this.planRepository.findOne({ where: { id } });

		if (!plan) {
			throw new BadRequestException("Plan not found");
		}

		if (plan.status != EPlanStatus.SENT) {
			throw new BadRequestException("Plan is not ready for approval");
		}

		plan.status = EPlanStatus.ACCEPTED;
		plan.approvedById = user.employee.position.employeePositionId;
		plan.approvedDate = new Date();
		plan.amharicApprovedDate = await formatEthiopianDateAmharic(
			new Date(plan.approvedDate).getTime(),
		);
		return await this.planRepository.save(plan);
	}

	async approveSubPlan(id: string, user: TCurrentUser): Promise<UpdateResult> {
		const plans = await this.planRepository.find({
			where: {
				parentPlanId: id,
				status: EPlanStatus.SENT,
			},
		});

		if (!plans.length) {
			throw new BadRequestException("Plan is not ready for approval");
		}

		const plan = await this.planRepository.update(
			{ parentPlanId: id, status: EPlanStatus.SENT },
			{
				status: EPlanStatus.ACCEPTED,
				approvedById: user.employee.position.employeePositionId,
				approvedDate: new Date(),
				amharicApprovedDate: await formatEthiopianDateAmharic(
					new Date().getTime(),
				),
			},
		);

		return plan;
	}

	async rejectPlan(id: string, user: TCurrentUser) {
		const plan = await this.planRepository.findOne({ where: { id } });

		if (!plan) {
			throw new BadRequestException("Plan not found");
		}

		if (plan.status != EPlanStatus.SENT) {
			throw new BadRequestException("Plan is not ready for approval");
		}

		plan.status = EPlanStatus.REJECTED;
		plan.approvedById = user.employee.position.employeePositionId;
		plan.approvedDate = new Date();
		plan.amharicApprovedDate = await formatEthiopianDateAmharic(
			new Date(plan.approvedDate).getTime(),
		);
		return await this.planRepository.save(plan);
	}

	async rejectSubPlan(id: string, user: TCurrentUser) {
		const plans = await this.planRepository.find({
			where: {
				parentPlanId: id,
				status: EPlanStatus.SENT,
			},
		});

		if (!plans.length) {
			throw new BadRequestException("Plan is not ready for approval");
		}

		const plan = await this.planRepository.update(
			{ parentPlanId: id, status: EPlanStatus.SENT },
			{
				status: EPlanStatus.REJECTED,
				approvedById: user.employee.position.employeePositionId,
				approvedDate: new Date(),
				amharicApprovedDate: await formatEthiopianDateAmharic(
					new Date().getTime(),
				),
			},
		);

		return plan;
	}

	async sentPlan(id: string, user: TCurrentUser) {
		const plan = await this.planRepository.findOne({ where: { id } });

		if (!plan) {
			throw new BadRequestException("Plan not found");
		}

		if (plan.status != EPlanStatus.DRAFT) {
			throw new BadRequestException("Plan is not ready for sending");
		}

		plan.status = EPlanStatus.SENT;
		plan.sentDate = new Date();
		plan.amharicSentDate = await formatEthiopianDateAmharic(
			new Date(plan.sentDate).getTime(),
		);
		return await this.planRepository.save(plan);
	}

	async sentSubPlan(id: string, user: TCurrentUser) {
		const plans = await this.planRepository.find({
			where: {
				parentPlanId: id,
				status: EPlanStatus.DRAFT,
			},
		});

		if (!plans.length) {
			throw new BadRequestException("Plan is not ready for sending");
		}

		const plan = await this.planRepository.update(
			{ parentPlanId: id, status: EPlanStatus.DRAFT },
			{
				status: EPlanStatus.SENT,
				sentDate: new Date(),
				amharicSentDate: await formatEthiopianDateAmharic(new Date().getTime()),
			},
		);

		return plan;
	}

	async update(id: string, itemData: PlanRequestDto, manager?: EntityManager) {
		const plan = await this.planRepository.findOne({ where: { id } });
		if (plan.status === EPlanStatus.ACCEPTED) {
			throw new BadRequestException("Plan is already accepted");
		}
		const result = await super.update(id, itemData, manager);
		await this.updatePlanBasedOnExecution(id);
		return result;
	}

	public async updatePlanBasedOnExecution(planId: string) {
		const result = await this.dataSource
			.getRepository(Plan)
			.createQueryBuilder("p")
			.leftJoin("p.employeePlans", "ep", "ep.timeframe = :timeframe", {
				timeframe: EPlanTimeframe.MONTHLY,
			})
			.select("SUM(ep.currentQuantity)", "totalCurrent")
			.addSelect("SUM(ep.expectedQuantity)", "totalExpected")
			.addSelect("p.weight", "weight")
			.addSelect("p.parentPlanId", "parentPlanId")
			.where("p.id = :planId", { planId })
			.groupBy("p.id")
			.getRawOne();

		const totalCurrent = Number(result?.totalCurrent ?? 0);
		const totalExpected = Number(result?.totalExpected ?? 0);
		const weight = Number(result?.weight ?? 0);
		const parentPlanId = result.parentPlanId;

		if (totalExpected === 0 && parentPlanId) {
			await this.updatePlan(parentPlanId);
			return;
		}

		await this.dataSource.getRepository(Plan).update(planId, {
			currentWeight: Number(
				((totalCurrent / totalExpected) * weight).toFixed(2),
			),
		});

		if (parentPlanId) {
			await this.updatePlan(parentPlanId);
		}
	}

	public async updateProgress(employeePlanId: string) {
		const empPlanRepo = this.dataSource.getRepository(EmployeePlan);
		const employeePlan = await empPlanRepo.findOne({
			where: { id: employeePlanId },
		});
		if (!employeePlan) throw new BadRequestException("EmployeePlan not found");

		await this.dataSource.getRepository(EmployeePlan).update(employeePlanId, {
			currentQuantity: employeePlan.currentQuantity + 1,
		});

		if (employeePlan.parentEmployeePlanId) {
			await this.updateProgress(employeePlan.parentEmployeePlanId);
		} else {
			await this.updatePlanBasedOnExecution(employeePlan.planId);
		}
	}

	public async updatePlan(planId: string) {
		const plan = await this.dataSource
			.getRepository(Plan)
			.findOneBy({ id: planId });

		if (!plan) throw new BadRequestException("Plan not found");

		const result = await this.dataSource
			.getRepository(Plan)
			.createQueryBuilder("p")
			.leftJoin("p.subPlans", "sp")
			.select("SUM(sp.currentWeight)", "totalCurrent")
			.addSelect("SUM(sp.weight)", "totalExpected")
			.addSelect("p.weight", "weight")
			.addSelect("p.parentPlanId", "parentPlanId")
			.where("p.id = :planId", { planId })
			.groupBy("p.id")
			.getRawOne();

		const totalCurrent = Number(result?.totalCurrent ?? 0);
		const totalExpected = Number(result?.totalExpected ?? 0);
		const weight = Number(result?.weight ?? 0);
		const parentPlanId = result.parentPlanId;

		if (totalExpected === 0) return;

		await this.dataSource.getRepository(Plan).update(planId, {
			currentWeight: Number(
				((totalCurrent / totalExpected) * weight).toFixed(2),
			),
		});

		if (parentPlanId) {
			await this.updatePlan(parentPlanId);
		}
	}
}
