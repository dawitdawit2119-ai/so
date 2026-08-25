import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EmployeePositionChangeRequestRepository } from "../repositories/employee-position-change-request.repository";
import { EmployeePositionRepository } from "../repositories/employee-position.repository";
import { PositionRepository } from "../repositories/position.repository";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import {
	EEmployeePositionChangeStatus,
	EEmployeePositionChangeType,
} from "@/so/utils/enums/statuses/employee-position-change-request.enum";
import type {
	CreateAssignChangeRequestDto,
	CreateRemoveChangeRequestDto,
	CreateTransferChangeRequestDto,
	EmployeePositionChangeRequestQueryDto,
	PendingEmployeePositionChangeRequestBatchesQueryDto,
	BulkApproveEmployeePositionChangeRequestsDto,
	RejectEmployeePositionChangeRequestDto,
	ReviewEmployeePositionChangeRequestDto,
	TCreateChangeRequestInput,
} from "../dtos/employee-position-change-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EmployeePositionChangeRequest } from "@/so/entities/iam/organization-structure/employee-position-change-request.entity";
import type { EntityManager } from "typeorm";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";

@Injectable()
export class EmployeePositionChangeRequestService {
	constructor(
		private readonly changeRequestRepository: EmployeePositionChangeRequestRepository,
		private readonly employeePositionRepository: EmployeePositionRepository,
		private readonly positionRepository: PositionRepository,
		private readonly authRepository: AuthRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
		private readonly unitConfigurationRepository: UnitConfigurationRepository,
	) {}

	async findAll(
		query: QueryParamsDto<EmployeePositionChangeRequest>,
		filters: EmployeePositionChangeRequestQueryDto,
	) {
		return this.changeRequestRepository.findAll(query, filters);
	}

	async findOne(id: string) {
		const request = await this.transactionService.executeInTransaction(
			async (qr) => this.changeRequestRepository.findById(qr.manager, id),
		);
		if (!request) {
			throw new NotFoundException("employee_position_change_request_not_found");
		}
		return request;
	}

	async findPendingBatches(
		filters: PendingEmployeePositionChangeRequestBatchesQueryDto,
	) {
		const requests =
			await this.changeRequestRepository.findPendingBatches(filters);
		const batches = new Map<
			string,
			{
				batchId: string;
				metadataSource?: string;
				unitId: string;
				organizationId: string;
				requestedByUserId: string;
				type: EEmployeePositionChangeType;
				createdAt?: Date;
				requests: EmployeePositionChangeRequest[];
			}
		>();

		for (const request of requests) {
			const batchId = request.metadata?.batchId;
			if (typeof batchId !== "string") {
				continue;
			}
			const key = [
				batchId,
				request.metadata?.source ?? "",
				request.unitId,
				request.requestedByUserId,
				request.type,
			].join(":");
			const batch = batches.get(key);
			if (batch) {
				batch.requests.push(request);
				continue;
			}
			batches.set(key, {
				batchId,
				metadataSource:
					typeof request.metadata?.source === "string"
						? request.metadata.source
						: undefined,
				unitId: request.unitId,
				organizationId: request.organizationId,
				requestedByUserId: request.requestedByUserId,
				type: request.type,
				createdAt: request.createdAt,
				requests: [request],
			});
		}

		return {
			items: Array.from(batches.values()).map((batch) => ({
				...batch,
				pendingCount: batch.requests.length,
			})),
		};
	}

	async createAssignRequest(
		dto: CreateAssignChangeRequestDto,
		requestedBy: TCurrentUser,
		metadata?: Record<string, unknown>,
	) {
		const position = await this.positionRepository.findOne(dto.toPositionId);
		if (!position) {
			throw new BadRequestException("position_not_found");
		}

		return this.createRequest(
			{
				type: EEmployeePositionChangeType.ASSIGN,
				employeeId: dto.employeeId,
				toPositionId: dto.toPositionId,
				unitId: position.unitId,
				organizationId: position.organizationId,
				requestedByUserId: requestedBy.id,
				requestReason: dto.requestReason,
				metadata,
			},
			requestedBy,
		);
	}

	async createTransferRequest(
		dto: CreateTransferChangeRequestDto,
		requestedBy: TCurrentUser,
	) {
		const toPosition = await this.positionRepository.findOne(dto.toPositionId);
		if (!toPosition) {
			throw new BadRequestException("position_not_found");
		}
		const requiresApproval =
			(
				await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
					toPosition.unitId,
				)
			)?.isApprovalRequiredForPositionChange === true;

		if (!requiresApproval) {
			return this.transactionService.executeInTransaction(async (qr) => {
				const fromEmployeePosition =
					await this.changeRequestRepository.findCurrentEmployeePosition(
						qr.manager,
						dto.employeeId,
						dto.fromPositionId,
					);
				if (!fromEmployeePosition) {
					throw new BadRequestException("employee_not_assigned_to_position");
				}

				const employeePosition = await this.transferEmployee(
					qr.manager,
					dto.employeeId,
					dto.fromPositionId,
					toPosition,
				);
				const employeeUserId =
					await this.employeePositionRepository.getUserIdFromEmployeePosition(
						qr.manager,
						dto.employeeId,
					);
				await this.authRepository.deleteAllSessions(employeeUserId, qr.manager);

				return { employeePosition, pendingHrApproval: false };
			});
		}

		return this.transactionService.executeInTransaction(async (qr) => {
			const fromEmployeePosition =
				await this.changeRequestRepository.findCurrentEmployeePosition(
					qr.manager,
					dto.employeeId,
					dto.fromPositionId,
				);
			if (!fromEmployeePosition) {
				throw new BadRequestException("employee_not_assigned_to_position");
			}

			return this.createRequestInTransaction(
				qr.manager,
				{
					type: EEmployeePositionChangeType.TRANSFER,
					employeeId: dto.employeeId,
					fromPositionId: dto.fromPositionId,
					toPositionId: dto.toPositionId,
					fromEmployeePositionId: fromEmployeePosition.id,
					unitId: toPosition.unitId,
					organizationId: toPosition.organizationId,
					requestedByUserId: requestedBy.id,
					requestReason: dto.requestReason,
				},
				requestedBy,
			);
		});
	}

	async createRemoveRequest(
		dto: CreateRemoveChangeRequestDto,
		requestedBy: TCurrentUser,
	) {
		const position = await this.positionRepository.findOne(dto.positionId);
		if (!position) {
			throw new BadRequestException("position_not_found");
		}

		return this.transactionService.executeInTransaction(async (qr) => {
			const fromEmployeePosition =
				await this.changeRequestRepository.findCurrentEmployeePosition(
					qr.manager,
					dto.employeeId,
					dto.positionId,
				);
			if (!fromEmployeePosition) {
				throw new BadRequestException("employee_not_assigned_to_position");
			}

			return this.createRequestInTransaction(
				qr.manager,
				{
					type: EEmployeePositionChangeType.REMOVE,
					employeeId: dto.employeeId,
					fromPositionId: dto.positionId,
					fromEmployeePositionId: fromEmployeePosition.id,
					unitId: position.unitId,
					organizationId: position.organizationId,
					requestedByUserId: requestedBy.id,
					requestReason: dto.requestReason,
				},
				requestedBy,
			);
		});
	}

	async requestAssignForPosition(
		manager: EntityManager,
		payload: {
			employeeId: string;
			position: Position;
			requestedByUserId: string;
			requestReason?: string;
			metadata?: Record<string, unknown>;
		},
	) {
		return this.createRequestInTransaction(
			manager,
			{
				type: EEmployeePositionChangeType.ASSIGN,
				employeeId: payload.employeeId,
				toPositionId: payload.position.id,
				unitId: payload.position.unitId,
				organizationId: payload.position.organizationId,
				requestedByUserId: payload.requestedByUserId,
				requestReason: payload.requestReason,
				metadata: payload.metadata,
			},
			{ id: payload.requestedByUserId } as TCurrentUser,
			false,
		);
	}

	async assignBulkForPositions(
		manager: EntityManager,
		payloads: Array<{
			employeeId: string;
			position: Position;
			requestedByUserId: string;
			requestReason?: string;
			metadata?: Record<string, unknown>;
		}>,
		requiresHrApproval: boolean,
	): Promise<void> {
		if (!payloads.length) {
			return;
		}

		const employeeIds = [
			...new Set(payloads.map((payload) => payload.employeeId)),
		];
		const [pendingRequests, activePositions] = await Promise.all([
			this.changeRequestRepository.findPendingForEmployees(
				manager,
				employeeIds,
			),
			this.employeePositionRepository.findActivePositionsForEmployees(
				manager,
				employeeIds,
			),
		]);

		if (pendingRequests.length) {
			throw new BadRequestException(
				"employee_has_pending_position_change_request",
			);
		}

		const activePairs = new Set(
			activePositions.map(
				(position) => `${position.employeeId}:${position.positionId}`,
			),
		);
		if (
			payloads.some((payload) =>
				activePairs.has(`${payload.employeeId}:${payload.position.id}`),
			)
		) {
			throw new BadRequestException("employee_already_assigned_to_position");
		}

		if (requiresHrApproval) {
			await this.changeRequestRepository.bulkCreate(
				manager,
				payloads.map((payload) => ({
					type: EEmployeePositionChangeType.ASSIGN,
					employeeId: payload.employeeId,
					toPositionId: payload.position.id,
					unitId: payload.position.unitId,
					organizationId: payload.position.organizationId,
					requestedByUserId: payload.requestedByUserId,
					requestReason: payload.requestReason,
					metadata: payload.metadata,
				})),
			);
			return;
		}

		await this.employeePositionRepository.bulkInviteEmployeesToPositions(
			manager,
			payloads.map((payload) => ({
				id: crypto.randomUUID(),
				employeeId: payload.employeeId,
				positionId: payload.position.id,
				unitId: payload.position.unitId,
			})),
		);
	}

	async approve(
		id: string,
		reviewer: TCurrentUser,
		dto: ReviewEmployeePositionChangeRequestDto,
	) {
		return this.transactionService.executeInTransaction(async (qr) =>
			this.approveInTransaction(qr.manager, id, reviewer, dto),
		);
	}

	async bulkApprove(
		dto: BulkApproveEmployeePositionChangeRequestsDto,
		reviewer: TCurrentUser,
	) {
		const pendingRequests =
			await this.changeRequestRepository.findPendingForBulkApprove({
				ids: dto.ids,
				unitId: dto.unitId,
				organizationId: dto.organizationId,
				type:
					dto.type ??
					(dto.ids?.length ? undefined : EEmployeePositionChangeType.ASSIGN),
				metadataSource: dto.metadataSource,
				batchId: dto.batchId,
			});

		if (!pendingRequests.length) {
			throw new BadRequestException(
				"employee_position_change_requests_not_found_for_bulk_approve",
			);
		}

		if (
			pendingRequests.every(
				(request) => request.type === EEmployeePositionChangeType.ASSIGN,
			)
		) {
			return this.transactionService.executeInTransaction(async (qr) => {
				const assignments = pendingRequests.map((request) => ({
					id: crypto.randomUUID(),
					employeeId: request.employeeId,
					positionId: request.toPositionId!,
					unitId: request.unitId,
				}));

				await this.employeePositionRepository.bulkInviteEmployeesToPositions(
					qr.manager,
					assignments,
				);
				await this.changeRequestRepository.markApprovedInBulk(
					qr.manager,
					pendingRequests.map((request, index) => ({
						id: request.id,
						resultingEmployeePositionId: assignments[index].id,
					})),
					reviewer.id,
					dto.reviewComment,
				);

				const employeeUsers =
					await this.employeePositionRepository.getUsersByEmployeeIds(
						qr.manager,
						pendingRequests.map((request) => request.employeeId),
					);
				const employeesById = new Map(
					employeeUsers.map((employee) => [employee.id, employee]),
				);
				await this.authRepository.deleteMultipleSessions(
					employeeUsers.map((employee) => employee.userId),
					qr.manager,
				);
				await this.notificationService.sendNotification(
					pendingRequests.map((request) => {
						const employee = employeesById.get(request.employeeId);
						if (!employee) {
							throw new NotFoundException("employee_position_not_found");
						}
						return this.buildEmployeeNotification(
							request,
							employee.userId,
							employee.name?.en,
							"approved",
						);
					}),
					qr.manager,
				);

				const approved = await this.changeRequestRepository.findByIds(
					qr.manager,
					pendingRequests.map((request) => request.id),
				);
				return {
					approved,
					failed: [],
					total: pendingRequests.length,
					approvedCount: approved.length,
					failedCount: 0,
				};
			});
		}

		const approved: EmployeePositionChangeRequest[] = [];
		const failed: { id: string; message: string }[] = [];

		for (const request of pendingRequests) {
			try {
				const reviewed = await this.transactionService.executeInTransaction(
					async (qr) =>
						this.approveInTransaction(qr.manager, request.id, reviewer, dto),
				);
				approved.push(reviewed);
			} catch (error) {
				failed.push({
					id: request.id,
					message:
						error instanceof Error
							? error.message
							: "employee_position_change_request_approval_failed",
				});
			}
		}

		return {
			approved,
			failed,
			total: pendingRequests.length,
			approvedCount: approved.length,
			failedCount: failed.length,
		};
	}

	async approvePendingForUnit(unitId: string, reviewer: TCurrentUser) {
		const pendingRequests =
			await this.changeRequestRepository.findPendingForBulkApprove({ unitId });
		const approved: EmployeePositionChangeRequest[] = [];
		const failed: { id: string; message: string }[] = [];

		for (const request of pendingRequests) {
			try {
				const reviewed = await this.transactionService.executeInTransaction(
					async (qr) =>
						this.approveInTransaction(qr.manager, request.id, reviewer, {}),
				);
				approved.push(reviewed);
			} catch (error) {
				failed.push({
					id: request.id,
					message:
						error instanceof Error
							? error.message
							: "employee_position_change_request_approval_failed",
				});
			}
		}

		return {
			approved,
			failed,
			total: pendingRequests.length,
			approvedCount: approved.length,
			failedCount: failed.length,
		};
	}

	async reject(
		id: string,
		reviewer: TCurrentUser,
		dto: RejectEmployeePositionChangeRequestDto,
	) {
		return this.transactionService.executeInTransaction(async (qr) => {
			const request = await this.getPendingRequestOrThrow(qr.manager, id);

			await this.changeRequestRepository.markReviewed(qr.manager, id, {
				status: EEmployeePositionChangeStatus.REJECTED,
				reviewedByUserId: reviewer.id,
				reviewComment: dto.reviewComment,
			});

			const employeeUserId =
				await this.employeePositionRepository.getUserIdFromEmployeePosition(
					qr.manager,
					request.employeeId,
				);
			await this.notifyEmployee(
				qr.manager,
				request,
				employeeUserId,
				"rejected",
			);

			return this.changeRequestRepository.findById(qr.manager, id);
		});
	}

	private async createRequest(
		input: TCreateChangeRequestInput,
		requestedBy: TCurrentUser,
	) {
		return this.transactionService.executeInTransaction(async (qr) =>
			this.createRequestInTransaction(qr.manager, input, requestedBy),
		);
	}

	private async createRequestInTransaction(
		manager: EntityManager,
		input: TCreateChangeRequestInput,
		requestedBy: TCurrentUser,
		notifyHr = false,
	) {
		await this.assertNoConflictingPendingRequest(manager, input);

		if (
			input.type === EEmployeePositionChangeType.ASSIGN &&
			input.toPositionId
		) {
			const isAlreadyAssigned =
				await this.employeePositionRepository.checkActivePosition(
					manager,
					input.employeeId,
					input.toPositionId,
				);
			if (isAlreadyAssigned) {
				throw new BadRequestException("employee_already_assigned_to_position");
			}
		}

		const request = await this.changeRequestRepository.create(manager, input);

		if (notifyHr) {
			await this.notifyHrPendingRequest(manager, request, requestedBy);
		}

		return request;
	}

	private async approveInTransaction(
		manager: EntityManager,
		id: string,
		reviewer: TCurrentUser,
		dto: ReviewEmployeePositionChangeRequestDto,
	) {
		const request = await this.getPendingRequestOrThrow(manager, id);
		const resultingEmployeePositionId = await this.applyApprovedRequest(
			manager,
			request,
		);

		await this.changeRequestRepository.markReviewed(manager, id, {
			status: EEmployeePositionChangeStatus.APPROVED,
			reviewedByUserId: reviewer.id,
			reviewComment: dto.reviewComment,
			resultingEmployeePositionId,
		});

		const employeeUserId =
			await this.employeePositionRepository.getUserIdFromEmployeePosition(
				manager,
				request.employeeId,
			);
		await this.authRepository.deleteAllSessions(employeeUserId, manager);
		await this.notifyEmployee(manager, request, employeeUserId, "approved");

		return this.changeRequestRepository.findById(manager, id);
	}

	private async getPendingRequestOrThrow(manager: EntityManager, id: string) {
		const request = await this.changeRequestRepository.findById(manager, id);
		if (!request) {
			throw new NotFoundException("employee_position_change_request_not_found");
		}
		if (request.status !== EEmployeePositionChangeStatus.PENDING) {
			throw new BadRequestException(
				"employee_position_change_request_not_pending",
			);
		}
		return request;
	}

	private async assertNoConflictingPendingRequest(
		manager: EntityManager,
		input: TCreateChangeRequestInput,
	) {
		const existing = await this.changeRequestRepository.findPendingForEmployee(
			manager,
			input.employeeId,
		);
		if (existing) {
			throw new BadRequestException(
				"employee_has_pending_position_change_request",
			);
		}
	}

	private async applyApprovedRequest(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
	): Promise<string | undefined> {
		switch (request.type) {
			case EEmployeePositionChangeType.ASSIGN:
				return this.applyAssign(manager, request);
			case EEmployeePositionChangeType.TRANSFER:
				return this.applyTransfer(manager, request);
			case EEmployeePositionChangeType.REMOVE:
				await this.applyRemove(manager, request);
				return request.fromEmployeePositionId;
			default:
				throw new BadRequestException("unsupported_position_change_type");
		}
	}

	private async applyAssign(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
	): Promise<string> {
		if (!request.toPositionId) {
			throw new BadRequestException("to_position_required_for_assign");
		}

		const employeePosition =
			await this.employeePositionRepository.inviteEmployeeToPosition(manager, {
				employeeId: request.employeeId,
				positionId: request.toPositionId,
				unitId: request.unitId,
			});
		return employeePosition.id;
	}

	private async applyTransfer(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
	): Promise<string> {
		if (!request.fromPositionId || !request.toPositionId) {
			throw new BadRequestException("positions_required_for_transfer");
		}

		const toPosition = await this.positionRepository.findOne(
			request.toPositionId,
		);
		if (!toPosition) {
			throw new BadRequestException("position_not_found");
		}

		const employeePosition = await this.transferEmployee(
			manager,
			request.employeeId,
			request.fromPositionId,
			toPosition,
		);
		return employeePosition.id;
	}

	private async transferEmployee(
		manager: EntityManager,
		employeeId: string,
		fromPositionId: string,
		toPosition: Position,
	) {
		await this.employeePositionRepository.removeAssignedEmployee(manager, {
			employeeId,
			positionId: fromPositionId,
		});

		return this.employeePositionRepository.inviteEmployeeToPosition(manager, {
			employeeId,
			positionId: toPosition.id,
			unitId: toPosition.unitId,
		});
	}

	private async applyRemove(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
	): Promise<void> {
		if (!request.fromPositionId) {
			throw new BadRequestException("from_position_required_for_remove");
		}

		await this.employeePositionRepository.removeAssignedEmployee(manager, {
			employeeId: request.employeeId,
			positionId: request.fromPositionId,
		});
	}

	private async notifyHrPendingRequest(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
		requestedBy: TCurrentUser,
	) {
		const subject = {
			en: "Position change pending HR approval",
			am: "የቦታ ለውጥ የኤች አር ማረጋገጫ በመጠባበቅ ላይ",
		};
		const content = {
			en: `A ${request.type} request was submitted and is awaiting HR review.`,
			am: `የ${request.type} ጥያቄ ቀርቧል እና የኤች አር ግምገማ በመጠባበቅ ላይ ነው።`,
		};

		await this.notificationService.sendNotification(
			[
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
					recipientId: requestedBy.id,
					recipientName: requestedBy.name?.en || requestedBy.username,
					subject,
					content,
					metadata: {
						changeRequestId: request.id,
						type: request.type,
					},
				},
			],
			manager,
		);
	}

	private async notifyEmployee(
		manager: EntityManager,
		request: EmployeePositionChangeRequest,
		employeeUserId: string,
		outcome: "approved" | "rejected",
	) {
		await this.notificationService.sendNotification(
			[
				this.buildEmployeeNotification(
					request,
					employeeUserId,
					request.employee?.name?.en,
					outcome,
				),
			],
			manager,
		);
	}

	private buildEmployeeNotification(
		request: EmployeePositionChangeRequest,
		employeeUserId: string,
		employeeName: string | undefined,
		outcome: "approved" | "rejected",
	) {
		const isApproved = outcome === "approved";
		const subject = {
			en: isApproved ? "Position change approved" : "Position change rejected",
			am: isApproved ? "የቦታ ለውጥ ጸድቋል" : "የቦታ ለውጥ ተቀባይነት አላገኘም",
		};
		const content = {
			en: isApproved
				? `Your ${request.type} request has been approved.`
				: `Your ${request.type} request has been rejected.`,
			am: isApproved
				? `የ${request.type} ጥያቄዎ ጸድቋል።`
				: `የ${request.type} ጥያቄዎ ተቀባይነት አላገኘም።`,
		};

		return {
			appKey: "SmartOffice:IAM",
			channel: ENotificationChannel.IN_APP,
			recipientId: employeeUserId,
			recipientName: employeeName || "Employee",
			subject,
			content,
			metadata: {
				changeRequestId: request.id,
				refreshToken: isApproved,
			},
		};
	}
}
