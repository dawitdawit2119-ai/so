import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { EmployeePositionRepository } from "../repositories/employee-position.repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { PositionRepository } from "../repositories/position.repository";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";
import type {
	AssignEmployeeToPositionDto,
	AssignUserToPositionDto,
	DelegationDto,
	MyDelegationsQueryParamsDto,
	MyDelegatesQueryParamsDto,
	ExtendDelegationDto,
	UpdateDelegationDateFromRecordDto,
	InactivateAnEmployeeDto,
	InviteEmployeeToPositionDto,
	AcceptDelegationDto,
	EndDelegationDto,
} from "../dtos/employee-position.dto";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { generateOTPMessage } from "src/util/otp";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { EntityManager } from "typeorm";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { EmployeeRepository } from "../repositories/employee.repository";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import axios from "axios";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { getRefererDomain } from "@/so/utils/services/domain";
import { SystemConfigurationRepository } from "../../system-configuration/repositories/system-configuration.repository";
import { EmployeePositionChangeRequestService } from "./employee-position-change-request.service";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";

@Injectable()
export class EmployeePositionService extends TRelationCrudService<
	EmployeePosition,
	Employee,
	Position
> {
	constructor(
		private readonly employeePositionRepository: EmployeePositionRepository,
		private readonly employeeRepository: EmployeeRepository,
		private readonly positionRepository: PositionRepository,
		private readonly authRepository: AuthRepository,
		private readonly userRepository: UserRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
		private readonly systemConfigRepository: SystemConfigurationRepository,
		private readonly changeRequestService: EmployeePositionChangeRequestService,
		private readonly unitConfigurationRepository: UnitConfigurationRepository,
	) {
		super(employeePositionRepository);
	}

	private async getDefaultPassword(): Promise<string | undefined> {
		return this.systemConfigRepository.getDefaultPassword();
	}

	async inviteNewEmployee(
		itemData: InviteEmployeeToPositionDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const position: Position = await this.positionRepository.findOne(
					itemData.positionId,
				);

				if (!position) {
					throw new BadRequestException("position_not_found");
				}

				await this.validateEmployeeLimit(position.unitId, queryRunner.manager);

				await this.authRepository.validateAccountExistence(
					{
						email: itemData.email,
						username: itemData.username,
						phoneNumber: itemData.phoneNumber,
					},
					"user_already_invited",
				);

				const defaultPassword = await this.getDefaultPassword();
				const employee = await this.authRepository.createEmployeeForPosition(
					queryRunner.manager,
					{
						email: itemData.email,
						name: itemData.name,
						username: itemData.username,
						organizationId: position.organizationId,
						unitId: position.unitId,
						phoneNumber: itemData.phoneNumber,
					},
					true,
					undefined,
					defaultPassword,
				);

				const inviteConfig =
					await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
						position.unitId,
					);
				const inviteRequiresApproval =
					inviteConfig?.isApprovalRequiredForPositionChange === true;

				if (inviteRequiresApproval) {
					await this.changeRequestService.requestAssignForPosition(
						queryRunner.manager,
						{
							employeeId: employee.id,
							position,
							requestedByUserId: user.id,
							metadata: {
								source: "invite",
								employeeId: employee.id,
								userId: employee.userId,
							},
						},
					);
				} else {
					await this.employeePositionRepository.inviteEmployeeToPosition(
						queryRunner.manager,
						{
							employeeId: employee.id,
							positionId: itemData.positionId,
							unitId: position.unitId,
						},
					);
				}

				const baseUrl = getRefererDomain(req);
				const otp = await this.sendOTPNotification(
					employee,
					queryRunner.manager,
					employee.code,
					baseUrl,
					user,
				);

				return {
					employeeId: employee.id,
					positionId: itemData.positionId,
					userId: employee.userId,
					pendingHrApproval: inviteRequiresApproval,
				};
			},
		);
	}

	async acceptEmployee(
		employeeId: string,
		currentUser: TCurrentUser,
		req: any,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const employee = await this.employeeRepository.findEmployee(employeeId);

				if (!employee) {
					throw new NotFoundException("Employee not Found");
				}

				if (!employee.user) {
					throw new NotFoundException("User not Found");
				}

				await this.userRepository.update(employee.userId, {
					status: EUserStatus.ACCEPTED,
				});

				const code = await this.authRepository.activateUser(
					queryRunner.manager,
					employee.user.id,
				);

				const baseUrl = getRefererDomain(req);
				const otp = await this.sendOTPNotification(
					employee,
					queryRunner.manager,
					code,
					baseUrl,
					currentUser,
				);

				return {
					employeeId: employee.id,
					userId: employee.userId,
				};
			},
		);
	}

	async rejectEmployee(employeeId: string, currentUser: TCurrentUser) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const employee = await this.employeeRepository.findOne(
					employeeId,
					queryRunner.manager,
				);

				if (!employee) {
					throw new NotFoundException("Employee not Found");
				}

				const user = await this.userRepository.findOne(employee.userId);

				if (!user) {
					throw new NotFoundException("User not Found");
				}

				await this.userRepository.update(employee.userId, {
					status: EUserStatus.REJECTED,
				});

				return {
					employeeId: employee.id,
					userId: employee.userId,
				};
			},
		);
	}

	async validateEmployeeLimit(unitId: string, entityManager: EntityManager) {
		const { employeeCount, globalConfig } =
			await this.employeeRepository.getUnitConfig(unitId, entityManager);

		if (
			globalConfig &&
			globalConfig.numberOfEmployeesPerUnit < employeeCount + 1
		) {
			throw new BadRequestException(
				`unit_employee_limit_reached:${globalConfig.numberOfEmployeesPerUnit}`,
			);
		}
	}

	async testNotification(phoneNumber: string, text: string) {
		await this.notificationService.sendNotification([
			{
				appKey: "SmartOffice:IAM",
				channel: ENotificationChannel.SMS,
				recipientPhoneNumber: phoneNumber,
				subject: { am: text },
				content: { am: text },
				recipientName: "Test User", // Placeholder, can be replaced with actual user name
			},
		]);
		// return this.notificationService.sendNotification([
		// 	{
		// 		appKey: "SmartOffice:IAM",
		// 		channel: ENotificationChannel.IN_APP,
		// 		recipientPhoneNumber: phoneNumber,
		// 		subject: { am: text },
		// 		content: { am: text },
		// 		recipientName: "Test User", // Placeholder, can be replaced with actual user name
		// 	},
		// ]);
	}

	private async sendOTPNotification(
		employee: Employee,
		manager: EntityManager,
		otp: string,
		baseUrl: string,
		senderUser?: TCurrentUser,
	) {
		const otpLink = generateOTPMessage({
			email: employee.user.email,
			otp: otp,
			type: EOtpType.SET_PASSWORD,
			userId: employee.userId,
			baseUrl,
		});

		await this.notificationService.sendNotification(
			[
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.SMS,
					recipientPhoneNumber: employee.user.phoneNumber,
					subject: { am: otpLink },
					content: { am: otpLink },
					recipientId: employee.userId,
					recipientName:
						senderUser?.name?.am ||
						senderUser?.name?.en ||
						senderUser?.username ||
						"Self Initiated",
				},
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
					recipientPhoneNumber: employee.user.phoneNumber,
					subject: { am: otpLink },
					content: { am: otpLink },
					recipientId: employee.userId,
					recipientName:
						senderUser?.name?.am ||
						senderUser?.name?.en ||
						senderUser?.username ||
						"Self Initiated",
				},
			],
			manager,
		);

		return otpLink;
	}

	async assignNewEmployee(
		itemData: AssignEmployeeToPositionDto,
		requestedBy: TCurrentUser,
	) {
		if (!itemData.employeeId && !itemData.userId) {
			throw new BadRequestException("either_employeeId_or_userId_required");
		}
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const position: Position = await this.positionRepository.findOne(
					itemData.positionId,
				);

				if (!position) {
					throw new BadRequestException("position_not_found");
				}
				await this.validateEmployeeLimit(position.unitId, queryRunner.manager);

				if (itemData.employeeId) {
					const isAlreadyAssigned =
						await this.employeePositionRepository.checkActivePosition(
							queryRunner.manager,
							itemData.employeeId,
							itemData.positionId,
						);

					if (isAlreadyAssigned) {
						throw new BadRequestException(
							"employee_already_assigned_to_position",
						);
					}
				}

				const newEmployee = itemData.employeeId
					? await this.employeePositionRepository.duplicatePendingEmployee(
							queryRunner.manager,
							itemData.employeeId,
							itemData.positionId,
							position,
						)
					: await this.employeePositionRepository.createEmployeeForPosition(
							{
								organizationId: position.organizationId,
								positionId: itemData.positionId,
								unitId: position.unitId,
								userId: itemData.userId,
							},
							queryRunner.manager,
						);

				const assignConfig =
					await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
						position.unitId,
					);
				const assignRequiresApproval =
					assignConfig?.isApprovalRequiredForPositionChange === true;

				if (assignRequiresApproval) {
					await this.changeRequestService.requestAssignForPosition(
						queryRunner.manager,
						{
							employeeId: newEmployee.id,
							position,
							requestedByUserId: requestedBy.id,
							metadata: {
								source: "assign",
								employeeId: newEmployee.id,
							},
						},
					);
				} else {
					await this.employeePositionRepository.inviteEmployeeToPosition(
						queryRunner.manager,
						{
							employeeId: newEmployee.id,
							positionId: itemData.positionId,
							unitId: position.unitId,
						},
					);
				}

				return {
					employeeId: newEmployee.id,
					positionId: itemData.positionId,
					pendingHrApproval: assignRequiresApproval,
				};
			},
		);
	}

	async assignUsersToPosition(
		itemData: AssignUserToPositionDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const position: Position = await this.positionRepository.findOne(
					itemData.positionId,
				);

				if (!position) {
					throw new BadRequestException("position_not_found");
				}

				const user = await this.authRepository.findUserById(itemData.userId);

				await this.validateEmployeeLimit(position.unitId, queryRunner.manager);

				if (
					user.userType === EUserType.INDIVIDUAL &&
					user.status !== EUserStatus.ACCEPTED
				) {
					throw new BadRequestException("user_not_finished_registration");
				}

				// For Phase 01
				const isAlreadyAssigned =
					await this.employeePositionRepository.checkActivePositionWithUserId(
						queryRunner.manager,
						itemData.userId,
						itemData.positionId,
					);

				if (isAlreadyAssigned) {
					throw new BadRequestException(
						"employee_already_assigned_to_position",
					);
				}

				const defaultPassword = await this.getDefaultPassword();
				const newEmployee = await this.authRepository.createEmployeeForPosition(
					queryRunner.manager,
					{
						name: user.name,
						email: user.email,
						username: user.username,
						organizationId: position.organizationId,
						unitId: position.unitId,
						phoneNumber: user.phoneNumber,
					},
					false,
					user.id,
					defaultPassword,
				);

				const assignUserConfig =
					await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
						position.unitId,
					);
				const assignUserRequiresApproval =
					assignUserConfig?.isApprovalRequiredForPositionChange === true;

				if (assignUserRequiresApproval) {
					await this.changeRequestService.requestAssignForPosition(
						queryRunner.manager,
						{
							employeeId: newEmployee.id,
							position,
							requestedByUserId: user.id,
							metadata: {
								source: "assign-user",
								userId: itemData.userId,
							},
						},
					);
				} else {
					await this.employeePositionRepository.inviteEmployeeToPosition(
						queryRunner.manager,
						{
							employeeId: newEmployee.id,
							positionId: itemData.positionId,
							unitId: position.unitId,
						},
					);
				}

				return {
					employeeId: newEmployee.id,
					positionId: itemData.positionId,
					pendingHrApproval: assignUserRequiresApproval,
				};
			},
		);
	}

	async canDelegateUser(user: TCurrentUser) {
		if (!user.employee?.position?.employeePositionId) {
			return {
				status: false,
				message: "user_has_no_position",
			};
		}
		const pendingDelegation =
			await this.employeePositionRepository.checkPendingDelegation(
				user.employee?.position?.employeePositionId,
			);

		if (pendingDelegation) {
			return {
				status: false,
				message:
					pendingDelegation.status === EEmployeePositionStatus.PENDING
						? "user_has_pending_delegation"
						: "user_has_active_delegation",
				delegationStatus: pendingDelegation.status,
				delegationId: pendingDelegation.id,
				delegationDeadline: pendingDelegation.endDate,
				delegationStartDate: pendingDelegation.startDate,
			};
		}

		return {
			status: true,
		};
	}

	async removeAssignedEmployee(
		itemData: InactivateAnEmployeeDto,
		requestedBy: TCurrentUser,
	) {
		const position = await this.positionRepository.findOne(itemData.positionId);

		if (!position) {
			throw new BadRequestException("position_not_found");
		}

		const removeConfig =
			await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
				position.unitId,
			);
		const removeRequiresApproval =
			removeConfig?.isApprovalRequiredForPositionChange === true;

		if (removeRequiresApproval) {
			return await this.changeRequestService.createRemoveRequest(
				{
					employeeId: itemData.employeeId,
					positionId: itemData.positionId,
				},
				requestedBy,
			);
		}

		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.employeePositionRepository.removeAssignedEmployee(
					queryRunner.manager,
					{
						employeeId: itemData.employeeId,
						positionId: itemData.positionId,
					},
				);
			},
		);
	}

	async delegateEmployeeToPosition(
		itemData: DelegationDto,
		user?: TCurrentUser,
	): Promise<EmployeePosition> {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const delegator =
					await this.employeePositionRepository.getDelegatorEmployeePosition(
						itemData.delegatorId,
					);

				if (user && delegator.employeeId !== user.employee.id) {
					throw new BadRequestException("can_not_delegate_to_other_employee");
				}

				if (
					delegator.positionId === itemData.positionId &&
					delegator.employeeId === itemData.employeeId
				) {
					throw new BadRequestException("can_not_delegate_to_self");
				}

				if (delegator.positionId === itemData.positionId) {
					throw new BadRequestException("can_not_delegate_to_same_position");
				}

				const isAlreadyAssigned =
					await this.employeePositionRepository.isAlreadyAssignedToPosition(
						queryRunner.manager,
						{
							employeeId: itemData.employeeId,
							positionId: delegator.positionId,
						},
					);

				if (isAlreadyAssigned) {
					throw new BadRequestException(
						"employee_already_assigned_to_position",
					);
				}

				await this.validateNoConcurrentActiveDelegation(
					queryRunner.manager,
					itemData.delegatorId,
					itemData.startDate ?? new Date(),
					itemData.endDate ?? null,
				);

				const resp =
					await this.employeePositionRepository.delegateEmployeeToPosition(
						queryRunner.manager,
						delegator.positionId,
						itemData.positionId,
						itemData,
						EEmployeePositionStatus.PENDING,
					);

				return resp;
			},
		);
	}

	async revertPendingEmployeePosition(employeePositionId: string) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.employeePositionRepository.revertPendingEmployeePosition(
					queryRunner.manager,
					employeePositionId,
				);
			},
		);
	}

	async acceptDelegation(payload: AcceptDelegationDto) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const delegation =
					await this.employeePositionRepository.acceptDelegation(
						queryRunner.manager,
						payload.recordId,
						payload.delegateEmployeePositionId,
						payload.status,
					);

				if (delegation && payload.status === EIncomingWorkflowStatus.ACCEPTED) {
					await this.authRepository.deleteMultipleSessions(
						[delegation.employee.userId, delegation.delegator.employee.userId],
						queryRunner.manager,
					);
				}
			},
		);
	}

	private async validateNoConcurrentActiveDelegation(
		manager: EntityManager,
		delegatorId: string,
		startDate: Date,
		endDate: Date | null,
	): Promise<void> {
		const hasOverlap =
			await this.employeePositionRepository.hasOverlappingActiveDelegation(
				manager,
				delegatorId,
				startDate,
				endDate,
			);
		if (hasOverlap) {
			throw new BadRequestException(
				"delegator_has_active_delegation_for_period",
			);
		}
	}

	private async getEmployeePositionStatusFromDelegationLetter(
		delegationLetterId: string,
	): Promise<{
		status: EEmployeePositionStatus;
		isRecordDispatched: boolean;
	}> {
		const record =
			await this.employeePositionRepository.findRecord(delegationLetterId);

		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		const isRecordApproved =
			record.statusKey === RecordStatusLabel[ERecordStatus.APPROVED];
		const isRecordDispatched =
			record.statusKey === RecordStatusLabel[ERecordStatus.DISPATCHED];

		const status =
			isRecordApproved || isRecordDispatched
				? EEmployeePositionStatus.APPROVED
				: EEmployeePositionStatus.PENDING;

		return {
			status,
			isRecordDispatched,
		};
	}

	private async removeDelegationLetter(recordId: string) {
		const baseUrl =
			process.env.RECORD_SERVICE_URL ?? process.env.RECORD_BASE_URL;

		if (!baseUrl) {
			throw new BadRequestException("record_service_url_not_configured");
		}

		const apiKey = process.env.API_KEY;
		if (!apiKey) {
			throw new BadRequestException("api_key_not_configured");
		}

		const response = await axios.patch(
			`${baseUrl.replace(/\/$/, "")}/records/remove-delegation-letter/${recordId}`,
			{},
			{
				headers: {
					"x-api-key": apiKey,
				},
			},
		);

		return response.data;
	}

	async endDelegation(
		delegationId: string,
		user: TCurrentUser,
		body?: EndDelegationDto,
	): Promise<EmployeePosition> {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const delegation = await this.employeePositionRepository.getDelegation(
					queryRunner.manager,
					delegationId,
					user.employee.position.employeePositionId,
				);
				const { now, amharicEndDate } = await this.validateEndDelegtion(
					delegation,
					user,
				);

				if (delegation.status === EEmployeePositionStatus.PENDING) {
					await this.employeePositionRepository.terminateEmployeePosition(
						queryRunner.manager,
						{
							delegationId,
							delegation,
							now,
							amharicEndDate,
							status: EEmployeePositionStatus.CANCELED,
						},
					);
					await this.removeDelegationLetter(delegation.delegationLetterId);
				}

				if (delegation.status === EEmployeePositionStatus.APPROVED) {
					await this.employeePositionRepository.terminateEmployeePosition(
						queryRunner.manager,
						{
							delegationId,
							delegation,
							now,
							amharicEndDate,
							status: EEmployeePositionStatus.TERMINATED,
						},
					);
					await this.employeePositionRepository.terminateUsersSessions(
						[delegation.delegator.employee.userId, delegation.employee.userId],
						queryRunner.manager,
					);
				}

				await this.employeePositionRepository.saveDelegationTerminationReason(
					queryRunner.manager,
					delegationId,
					user.employee.position.employeePositionId,
					body?.comment,
				);

				return {
					...delegation,
					isCurrent: false,
					endDate: now,
					amharicEndDate,
				};
			},
		);
	}

	private async validateEndDelegtion(
		delegation: EmployeePosition,
		user: TCurrentUser,
	) {
		const now = new Date();
		const amharicEndDate = await formatEthiopianDateAmharic(now.getTime());

		if (!delegation) {
			throw new BadRequestException("delegation_not_found");
		}

		if (!delegation.isDelegate) {
			throw new BadRequestException("delegation_not_active");
		}

		if (!delegation.isCurrent) {
			throw new BadRequestException("delegation_already_ended");
		}

		if (delegation.delegatorId !== user.employee.position.employeePositionId) {
			throw new BadRequestException(
				"you_are_not_authorized_to_end_this_delegation",
			);
		}

		if (delegation.endDate && delegation.endDate < new Date()) {
			throw new BadRequestException("delegation_position_is_inactive");
		}
		return { now, amharicEndDate };
	}

	async extendDelegation(
		itemData: ExtendDelegationDto,
	): Promise<EmployeePosition> {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.employeePositionRepository.extendDelegation(
					queryRunner.manager,
					itemData.delegationId,
					itemData.endDate,
				);
			},
		);
	}

	async updateDelegationDateFromRecord(
		itemData: UpdateDelegationDateFromRecordDto,
	): Promise<EmployeePosition> {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				if (itemData.startDate && itemData.startDate < new Date()) {
					throw new BadRequestException("start_date_is_in_the_past");
				}
				if (itemData.endDate && itemData.endDate < new Date()) {
					throw new BadRequestException("end_date_is_in_the_past");
				}
				if (
					itemData.startDate &&
					itemData.endDate &&
					itemData.startDate > itemData.endDate
				) {
					throw new BadRequestException("start_date_cannot_be_after_end_date");
				}

				return await this.employeePositionRepository.updateDelegationDateFromRecord(
					queryRunner.manager,
					itemData,
				);
			},
		);
	}

	async getMyDelegatedPositions(
		user: TCurrentUser,
		query: QueryParamsDto<EmployeePosition>,
		params: MyDelegationsQueryParamsDto,
	) {
		return await this.employeePositionRepository.getMyDelegatedPositions(
			user.employee.id,
			query,
			params,
		);
	}

	async getMyDelegates(
		user: TCurrentUser,
		query: QueryParamsDto<EmployeePosition>,
		params: MyDelegatesQueryParamsDto,
	) {
		return await this.employeePositionRepository.getMyDelegates(
			user.employee.position.employeePositionId,
			query,
			params,
		);
	}
}
