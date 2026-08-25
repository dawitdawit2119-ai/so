import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ExecutionRepository } from "../repositories/execution.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Execution } from "@/so/entities/performance/queue/execution.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ExecutionRequestDto } from "../dtos/request/execution.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueueRepository } from "../repositories/queue.repository";
import { EQueueStatus } from "@/so/utils/enums/performance/queue.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { EExecutionStatus } from "@/so/utils/enums/performance/execution.enum";
import { EPlanType } from "@/so/utils/enums/performance/plan.enum";

@Injectable()
export class ExecutionService extends TExtraCrudService<Execution> {
	constructor(
		private readonly executionRepository: ExecutionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		protected readonly rmsRMQClient: ClientProxy,
		private readonly queueRepository: QueueRepository,
	) {
		super(executionRepository, rmsRMQClient);
	}

	async startExecution(
		executionRequestDto: ExecutionRequestDto,
		user: TCurrentUser,
	) {
		const execution = this.executionRepository.create(executionRequestDto);
		return execution;
	}

	async callExecution(user: TCurrentUser) {
		if (
			await this.executionRepository.hasActiveExecution(
				user.employee.position.employeePositionId,
			)
		) {
			throw new BadRequestException("execution_in_progress");
		}

		const queue = await this.queueRepository.nextQueue(
			user.employee.position.id,
		);
		if (!queue) {
			throw new BadRequestException("no_queue_found");
		}

		const employeePlan = await this.queueRepository.getCurrentWeekEmployeePlan(
			user.employee.position.employeePositionId,
		);

		if (!employeePlan) {
			throw new BadRequestException("no_employee_plan_found");
		}

		await this.queueRepository.update(queue.id, {
			status: EQueueStatus.CALLED,
		});

		const now = new Date();
		const amharicChangedAt = await formatEthiopianDateAmharic(now.getTime());

		const execution = await this.executionRepository.create({
			employeePositionId: user.employee.position.employeePositionId,
			employeePlanId: employeePlan.id,
			queueId: queue.id,
			serviceId: queue.serviceId,
			startDate: now,
			amharicStartDate: amharicChangedAt,
			calledAt: now,
			amharicCalledAt: amharicChangedAt,
			quantity: 1,
			status: EExecutionStatus.CALLED,
			planType: EPlanType.NUMBER,
		});
		return queue;
	}

	async finishExecution(executionId: string, user: TCurrentUser) {
		return await this.executionRepository.finishExecution(executionId);
	}

	async endExecution(executionId: string, user: TCurrentUser) {
		// TODO: Check if the user has permission to end execution

		await this.executionRepository.endExecution(executionId);
	}

	async myActiveExecution(user: TCurrentUser) {
		return await this.executionRepository.myActiveExecution(
			user.employee.position.employeePositionId,
		);
	}
}
