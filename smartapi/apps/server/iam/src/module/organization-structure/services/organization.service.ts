import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { BadRequestException, Injectable } from "@nestjs/common";
import { OrganizationRepository } from "../repositories/organization.repository";
import type {
	CreateOrganizationAdminDto,
	OrganizationDto,
} from "../dtos/organization.dto";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { EmployeeRepository } from "../repositories/employee.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { generateOTPMessage } from "src/util/otp";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { EntityManager } from "typeorm";
import { CreateBranchUnitDto } from "../dtos/unit.dto";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { getRefererDomain } from "@/so/utils/services/domain";

@Injectable()
export class OrganizationService extends TEntityCrudService<Organization> {
	constructor(
		private readonly roleRepository: OrganizationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly employeeRepository: EmployeeRepository,
		private readonly userRepository: UserRepository,
		private readonly authRepository: AuthRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
	) {
		super(roleRepository, rmsRMQClient);
	}

	async update(
		id: string,
		itemData: OrganizationDto,
		user?: TCurrentUser,
	): Promise<any> {
		if (itemData.isSuperAdmin) {
			throw new BadRequestException(
				"superadmin organization can not be updated",
			);
		}

		return await this.roleRepository.update(id, itemData);
	}

	async findAllWithFilter(
		query: QueryParamsDto<Organization>,
		nameParam?: any,
		organizationTypeKey?: string,
	): Promise<{ count: number; items: Organization[] }> {
		return await this.roleRepository.findAllWithFilter(
			query,
			nameParam,
			organizationTypeKey,
		);
	}

	async getOrganizationWithAdminFlag(
		query: QueryParamsDto<Organization>,
		name?: string,
	): Promise<{ count: number; items: Organization[] }> {
		return await this.roleRepository.getOrganizationWithUserCount(query, name);
	}

	async getOrganizationReport(organizationId: string) {
		return await this.roleRepository.getOrganizationReport(organizationId);
	}

	async getOrganizationReportByUnit(organizationId: string, unitId: string) {
		return await this.roleRepository.getOrganizationReportByUnit(
			organizationId,
			unitId,
		);
	}

	async create(payload: OrganizationDto) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				if (payload.isSuperAdmin) {
					throw new BadRequestException(
						"superadmin organization can not be created",
					);
				}

				const orgExists = await this.roleRepository.existsByKey(payload.key);

				if (orgExists) throw new BadRequestException("organization_key_exists");

				if (payload.parentId) {
					await this.validateParentOrganization(queryRunner.manager, payload);
				}

				const organization =
					(await this.roleRepository.createOrganizationWithStructure(
						queryRunner.manager,
						{
							code: payload.key,
							name: payload.name,
							orgTypeId: payload.organizationTypeId,
							parentId: payload.parentId,
							isGovernmentOrganization: payload?.isGovernmentOrganization,
						},
					)) as Organization;

				return organization as any;
			},
		);
	}

	private async validateParentOrganization(
		manager: EntityManager,
		payload: OrganizationDto,
	) {
		const parentOrg = await this.roleRepository.getGlobalOrgConfig(
			payload.parentId,
			manager,
		);
		if (parentOrg?.numberOfSubOrganizations) {
			await this.validateSubOrganizationLimit(manager, payload, parentOrg);
		}
	}

	private async validateSubOrganizationLimit(
		manager: EntityManager,
		payload: OrganizationDto,
		parentOrg: GlobalOrganizationConfiguration,
	) {
		const childOrgsCount =
			await this.roleRepository.getBrotherOrganizationCount(
				payload.parentId,
				manager,
			);

		if (childOrgsCount >= parentOrg.numberOfSubOrganizations) {
			throw new BadRequestException(
				"parent_organization_sub_organization_limit_reached",
			);
		}
	}

	async getChildrenOrganizations(id: string) {
		const children = await this.roleRepository.getChildrenOrganizations(id);

		if (!children) throw new BadRequestException("organization_not_found");

		return children;
	}

	async getEmployeesUnderOrganization(id: string) {
		return await this.roleRepository.getEmployeeUnderOrganization(id);
	}

	async activateOrganization(organizationId: string) {
		return await this.roleRepository.activateOrganization(organizationId);
	}

	async debarOrganization(organizationId: string) {
		return await this.roleRepository.debarOrganization(organizationId);
	}

	async createBranchOrganization(payload: CreateBranchUnitDto) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.roleRepository.createBranchOrganization(
					queryRunner.manager,
					payload,
				);
			},
		);
	}
	async createOrganizationAdmin(
		payload: CreateOrganizationAdminDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.createOrganizationUser(payload, user, req, false);
	}

	async createPeopleOperation(
		payload: CreateOrganizationAdminDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.createOrganizationUser(payload, user, req, true);
	}

	private async createOrganizationUser(
		payload: CreateOrganizationAdminDto,
		user: TCurrentUser,
		req: any,
		peopleOperation: boolean,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			await this.authRepository.validateAccountExistence(
				{
					email: payload.email,
					username: payload.username,
					phoneNumber: payload.phoneNumber,
				},
				"user_already_invited",
			);

			const admin = peopleOperation
				? await this.roleRepository.createPeopleOperation(payload, qr.manager)
				: await this.roleRepository.createOrganizationAdmin(
						payload,
						qr.manager,
					);

			const baseUrl = getRefererDomain(req);
			const otp = await this.sendOTPNotification(
				admin,
				user,
				qr.manager,
				admin.orgAdminEmployee.code,
				baseUrl,
			);

			return {
				otpMessage: otp,
			};
		});
	}

	async sendOTPNotification(
		employee: Employee,
		senderUser: TCurrentUser,
		manager: EntityManager,
		otp: string,
		baseUrl: string,
	) {
		const otpLink = generateOTPMessage({
			baseUrl: baseUrl,
			email: employee.user.email,
			otp: otp,
			type: EOtpType.SET_PASSWORD,
			userId: employee.userId,
		});

		await this.notificationService.sendNotification(
			[
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.SMS,
					recipientPhoneNumber: employee.user.phoneNumber,
					subject: { am: otpLink },
					content: { am: otpLink },
					recipientId: senderUser.id,
					recipientName:
						senderUser.name?.am ||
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
					recipientId: senderUser.id,
					recipientName:
						senderUser.name?.am ||
						senderUser?.name?.en ||
						senderUser?.username ||
						"Self Initiated",
				},
			],
			manager,
		);

		return otpLink;
	}

	async getOrganizationAdminUsers(
		organizationId: string,
		query: QueryParamsDto<Employee>,
	) {
		return await this.userRepository.getOrganizationAdminUsers(
			organizationId,
			query,
		);
	}

	async getOrganizationPeopleOperationUsers(
		organizationId: string,
		query: QueryParamsDto<Employee>,
	) {
		return await this.userRepository.getOrganizationPeopleOperationUsers(
			organizationId,
			query,
		);
	}

	async getAllAdminUsersByOrganization(
		organizationId: string,
		query: QueryParamsDto<User>,
	) {
		return await this.userRepository.getAllAdminUsersByOrganization(
			organizationId,
			query,
		);
	}

	async getRecordReceiverOrganizations(
		query: QueryParamsDto<Organization>,
		user: TCurrentUser,
	) {
		return await this.roleRepository.getOrganizationsForRecordReceiver(
			query,
			user,
		);
	}

	async getChildren(id: string) {
		return await this.roleRepository.getOrganizationHierarchy();
	}

	async getMyAdminOrganizations(
		user: TCurrentUser,
		query: QueryParamsDto<Organization>,
	) {
		return await this.roleRepository.getMyAdminOrganizations(user.id, query);
	}

	async getMyPeopleOperationOrganizations(
		user: TCurrentUser,
		query: QueryParamsDto<Organization>,
	) {
		return await this.roleRepository.getMyPeopleOperationOrganizations(
			user.id,
			query,
		);
	}

	async getPeopleOperationUsers(
		organizationId: string,
		query: QueryParamsDto<Employee>,
	) {
		return await this.userRepository.getOrganizationPeopleOperationUsers(
			organizationId,
			query,
		);
	}
}
