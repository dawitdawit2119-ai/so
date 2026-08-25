import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { type Repository, type DeepPartial, In, EntityManager } from "typeorm";
import { Execution } from "@/so/entities/performance/queue/execution.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import {
	ExecutionParamsDto,
	ExecutionRequestDto,
} from "../dtos/request/execution.dto";
import { EExecutionStatus } from "@/so/utils/enums/performance/execution.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { DataSource } from "typeorm";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { EQueueStatus } from "@/so/utils/enums/performance/queue.enum";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
@Injectable()
export class ExecutionRepository extends TExtraCrudRepository<Execution> {
	constructor(
		@InjectRepository(Execution)
		private readonly executionRepo: Repository<Execution>,
		private readonly dataSource: DataSource,
	) {
		super(executionRepo, "employeePositionId");
	}

	async createNonQueueExecution(itemData: Execution, manager?: EntityManager) {
		const hasChildPlans = await this.dataSource
			.getRepository(EmployeePlan)
			.exists({
				where: { parentEmployeePlanId: itemData.employeePlanId },
			});

		if (hasChildPlans) {
			throw new BadRequestException(
				"This plan has child plans please create execution for child plans",
			);
		}

		itemData.amharicStartDate = await formatEthiopianDateAmharic(
			new Date(itemData.startDate).getTime(),
		);
		itemData.amharicEndDate = await formatEthiopianDateAmharic(
			new Date(itemData.endDate).getTime(),
		);
		const repo = manager
			? manager.getRepository(Execution)
			: this.executionRepo;
		const items = repo.create(itemData);
		await repo.insert(items);
		await this.finishExecution(items.id);
		return items;
	}

	async findAll(
		parentId: string,
		query?: ExecutionParamsDto,
		manager?: EntityManager,
	) {
		const repo = manager
			? manager.getRepository(Execution)
			: this.executionRepo;
		const { status = undefined, date = undefined } = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				employeePositionId: parentId,
				status,
				startDate: date,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async finishExecution(executionId: string) {
		const execution = await this.executionRepo.findOneBy({ id: executionId });

		if (!execution) {
			throw new BadRequestException("Execution not found");
		}

		if (execution.status !== EExecutionStatus.STARTED) {
			throw new BadRequestException("Execution is not ready for finish");
		}

		await this.updateProgress(execution.employeePlanId);

		await this.executionRepo.update(executionId, {
			status: EExecutionStatus.FINISHED,
			endDate: new Date(),
			stoppedAt: new Date(),
			amharicStoppedAt: await formatEthiopianDateAmharic(new Date().getTime()),
		});

		await this.dataSource.getRepository(Queue).update(execution.queueId, {
			status: EQueueStatus.FINISHED,
		});

		return execution;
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

	async endExecution(executionId: string): Promise<void> {
		await this.executionRepo.update(executionId, {
			status: EExecutionStatus.ENDED,
			endDate: new Date(),
			endedAt: new Date(),
			amharicEndedAt: await formatEthiopianDateAmharic(new Date().getTime()),
		});
	}

	async hasActiveExecution(employeePositionId: string) {
		return await this.executionRepo.exists({
			where: {
				employeePositionId,
				status: In([EExecutionStatus.STARTED, EExecutionStatus.CALLED]),
			},
		});
	}

	public async myActiveExecution(employeePositionId: string) {
		return await this.executionRepo.findOne({
			where: {
				employeePositionId,
				status: In([EExecutionStatus.STARTED, EExecutionStatus.CALLED]),
			},
			relations: {
				queue: {
					queueGroup: true,
				},
				service: true,
			},
		});
	}
}
