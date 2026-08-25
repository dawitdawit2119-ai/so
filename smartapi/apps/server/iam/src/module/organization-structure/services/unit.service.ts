import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import {
	EPReferredLanguage,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { getRefererDomain } from "@/so/utils/services/domain";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { HttpService } from "@nestjs/axios";
import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
} from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { AddExternalReferenceNumberDto } from "../dtos/unit-configuration.dto";
import { UpdatePeopleOperationDto } from "../dtos/unit.dto";
import {
	AddReferenceNumberDto,
	CreateUnitAdminDto,
	RelateUnitToUnitDto,
	UnitDto,
} from "../dtos/unit.dto";
import { EmployeeRepository } from "../repositories/employee.repository";
import { UnitRepository } from "../repositories/unit.repository";
import { OrganizationService } from "./organization.service";

@Injectable()
export class UnitService extends TExtraCrudService<Unit> {
	private readonly logger = new Logger(UnitService.name);

	constructor(
		private readonly unitRepository: UnitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly userRepository: UserRepository,
		private readonly httpService: HttpService,
		private readonly notificationService: NotificationService,
		private readonly organizationService: OrganizationService,
		private readonly transactionService: TransactionService,
		private readonly authRepository: AuthRepository,
		private readonly employeeRepository: EmployeeRepository,
	) {
		super(unitRepository, rmsRMQClient);
	}

	async create(itemData: UnitDto, user: TCurrentUser): Promise<Unit | Unit[]> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			if (itemData.parentUnitId) {
				await this.validateSubUnitCreation(itemData, qr);
			}

			if (!itemData.organizationId) {
				throw new BadRequestException("organization_id_required");
			}

			await this.validateUnitCreationForOrganization(
				itemData.organizationId,
				qr.manager,
			);

			return await this.unitRepository.create(itemData);
		});
	}

	private async validateSubUnitCreation(itemData: UnitDto, qr) {
		const parent = await this.unitRepository.getGlobalUnitConfig(
			itemData.parentUnitId,
			qr.manager,
		);

		const brotherUnitsCount = await this.unitRepository.getBrotherUnitCount(
			itemData.parentUnitId,
			qr.manager,
		);

		if (
			parent &&
			parent.numberOfSubUnits !== null &&
			brotherUnitsCount >= parent.numberOfSubUnits
		) {
			throw new BadRequestException(
				`Cannot create more units under the specified parent unit. The limit of ${parent.numberOfSubUnits} sub-units has been reached.`,
			);
		}
	}

	private async validateUnitCreationForOrganization(
		organizationId: string,
		manager,
	) {
		const orgConfig =
			await this.unitRepository.getOrganizationConfigByOrganizationId(
				organizationId,
				manager,
			);

		if (!orgConfig) {
			throw new BadRequestException(
				"organization_configuration_not_contact_super_admin",
			);
		}

		if (!orgConfig.canCreateBranchByItself) {
			throw new BadRequestException("organization_cannot_create_units");
		}

		if (orgConfig.maximumNumberOfUnits === null) {
			return;
		}

		const unitCount = await this.unitRepository.getOrganizationUnitCount(
			organizationId,
			manager,
		);

		if (unitCount >= orgConfig.maximumNumberOfUnits) {
			throw new BadRequestException("organization_maximum_unit_limit_reached");
		}
	}

	async findUnitHierarchy(unitId: string) {
		const units = await this.unitRepository.findUnitWithDepartmentId(unitId);

		// const hierarchy = this.buildHierarchy(units.departments);

		return units;
	}

	async findCurrentEmployees(
		unitId: string,
		preferredLanguage?: EPReferredLanguage,
	) {
		return await this.unitRepository.findCurrentEmployees(
			unitId,
			preferredLanguage,
		);
	}

	async findUnitsOtherThanMine(
		user: TCurrentUser,
		query?: QueryParamsDto<Unit>,
	) {
		return await this.unitRepository.notMine(
			user.employee.organizationId,
			user.employee.unitId,
			query,
		);
	}

	async getMyContextUnits(user: TCurrentUser, query?: QueryParamsDto<Unit>) {
		return await this.unitRepository.findMyContextUnits(
			user.employee.organizationId,
			user.employee.unitId,
			query,
		);
	}

	async addReferenceNumberPrefix(unitId: string, body: AddReferenceNumberDto) {
		return await this.unitRepository.addReferenceNumberPrefix(
			unitId,
			body.referenceNumberPrefix,
		);
	}

	async findChildrenUnits(unitId: string, query: QueryParamsDto<Unit>) {
		return await this.unitRepository.findChildrenUnits(unitId, query);
	}

	async relateUnitToUnit(payload: RelateUnitToUnitDto) {
		return await this.unitRepository.relateUnitToUnit(
			payload.unitId,
			payload.newParentUnitId,
		);
	}
	// 	private buildHierarchy(departments: Department[]): Department[] {
	// 		const departmentMap = new Map<string, Department>();

	// 		// Map each department by its ID
	// 		for (const department of departments) {
	// 			departmentMap.set(department.id.toString(), {
	// 				...department,
	// 				subDepartments: [],
	// 			});
	// 		}

	// 		const rootDepartments: Department[] = [];

	// 		// Build the hierarchy
	// 		for (const department of departments) {
	// 			if (department.parentDepartmentId) {
	// 				const parent = departmentMap.get(
	// 					department.parentDepartmentId.toString(),
	// 				);
	// 				if (parent) {
	// 					parent.subDepartments.push(
	// 						departmentMap.get(department.id.toString()),
	// 					);
	// 				}
	// 			} else {
	// 				rootDepartments.push(departmentMap.get(department.id.toString()));
	// 			}
	// 		}

	// 		return rootDepartments;
	// 	}
	// }

	async createUnitAdmin(
		payload: CreateUnitAdminDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.createUnitUser(payload, user, req, false);
	}

	async createPeopleOperation(
		payload: CreateUnitAdminDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.createUnitUser(payload, user, req, true);
	}

	private async createUnitUser(
		payload: CreateUnitAdminDto,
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
				? await this.unitRepository.createPeopleOperation(payload, qr.manager)
				: await this.unitRepository.createUnitAdmin(payload, qr.manager);

			const baseUrl = getRefererDomain(req);
			const otp = await this.organizationService.sendOTPNotification(
				admin,
				user,
				qr.manager,
				admin.unitAdminEmployee.code,
				baseUrl,
			);

			return {
				otpMessage: otp,
			};
		});
	}

	async checkIfRequirementSatisfied(id: string) {
		const unit = await this.unitRepository.getUnitForRequirment(id);

		if (!unit) {
			throw new NotFoundException(`Unit with id ${id} not found`);
		}

		const requirements = {
			hasSeal:
				unit.seals.filter((seal) => seal.uploadedSuccessfully && seal.isCurrent)
					?.length > 0,
			hasHeader:
				unit.headers?.filter(
					(header) => header.uploadedSuccessfully && header.isCurrent,
				)?.length > 0,
			hasFooter:
				unit.footers?.filter(
					(footer) => footer.uploadedSuccessfully && footer.isCurrent,
				).length > 0,
			internalPrefix: !!unit.configuration?.internalPrefix,
			externalPrefix: !!unit.recordPrefixes.find(
				(prefix) => prefix.recordTypeKey === ERecordType.EXTERNAL,
			),
			internalSuffix: !!unit.configuration?.internalSuffix,
			externalSuffix: !!unit.recordSuffixes.find(
				(suffix) => suffix.recordTypeKey === ERecordType.EXTERNAL,
			),
		};

		const allSatisfied = Object.values(requirements).every(Boolean);
		return {
			unitId: id,
			requirements,
			allSatisfied,
		};
	}

	async getUnitAdminUsers(unitId: string, query: QueryParamsDto<Employee>) {
		return await this.userRepository.getUnitAdminUsers(unitId, query);
	}

	async getUnitPeopleOperationUsers(
		unitId: string,
		query: QueryParamsDto<Employee>,
	) {
		return await this.userRepository.getUnitPeopleOperationUsers(unitId, query);
	}

	async getMyAdminUnits(
		user: TCurrentUser,
		organizationId: string,
		query: QueryParamsDto<Unit>,
	) {
		return await this.unitRepository.getMyAdminUnits(
			user.id,
			organizationId,
			query,
		);
	}

	async getMyPeopleOperationUnits(
		user: TCurrentUser,
		organizationId: string,
		query: QueryParamsDto<Unit>,
	) {
		return await this.unitRepository.getMyPeopleOperationUnits(
			user.id,
			organizationId,
			query,
		);
	}

	async getPeopleOperationUsers(
		unitId: string,
		query: QueryParamsDto<Employee>,
	) {
		return await this.userRepository.getUnitPeopleOperationUsers(unitId, query);
	}

	async updatePeopleOperation(id: string, payload: UpdatePeopleOperationDto) {
		return await this.userRepository.updatePeopleOperationUser(id, payload);
	}
}
