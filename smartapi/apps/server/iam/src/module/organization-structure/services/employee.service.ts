import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { EmployeeRepository } from "../repositories/employee.repository";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { UploadUserDto } from "../dtos/upload-csv.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import {
	BulkCreateUsersAndPositionsDto,
	BulkUpsertPositionsDto,
	UploadPositionsDto,
	UploadUsersDto,
} from "../dtos/upload-csv-2.dto";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { User } from "@/so/entities/iam/user/user.entity";
import { EEmployeeStatus } from "@/so/utils/enums/user.enum";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { generateRandomString } from "@/so/utils/random";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { generateOTPMessage } from "src/util/otp";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { EntityManager, QueryFailedError } from "typeorm";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { PositionRepository } from "../repositories/position.repository";
import { BulkCreateUsersAndPositionsResponseDto } from "../dtos/upload-csv-2.response.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { PositionTypeService } from "./position-type.service";
import { parseUniqueViolation } from "@/so/utils/services/query-failure.error";
import { PositionScopeToFetch } from "@/so/utils/enums/iam/position-scope-to-fetch.enum";
import { PositionConfigurationRepository } from "../repositories/position-configuration.repository";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";
import { hashPassword } from "@/so/utils/argon";
import { EmployeeParamsDto } from "../dtos/employee.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { getRefererDomain } from "@/so/utils/services/domain";
import { EmployeePositionChangeRequestService } from "./employee-position-change-request.service";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";

type BulkUploadRowType = "global" | "position" | "user";

type BulkUploadValidationError = {
	rowType: BulkUploadRowType;
	field: string;
	code: string;
	message?: string;
	row?: number;
	value?: string | null;
};

@Injectable()
export class EmployeeService extends TExtraCrudService<Employee> {
	constructor(
		private readonly employeeRepository: EmployeeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly positionRepository: PositionRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
		private readonly positionTypeService: PositionTypeService,
		private readonly positionConfigurationRepository: PositionConfigurationRepository,
		private readonly unitConfigurationRepository: UnitConfigurationRepository,
		private readonly changeRequestService: EmployeePositionChangeRequestService,
	) {
		super(employeeRepository, rmsRMQClient);
	}

	async findAllWithUnit(
		parentId: string,
		query?: EmployeeParamsDto,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.employeeRepository.findAllWithUnit(parentId, query);
	}
	async findAllActiveWithUnit(
		parentId: string,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.employeeRepository.findActiveEmployeesByUnit(
			parentId,
			query,
		);
	}
	async findAllNotMeWithUnit(
		parentId: string,
		user: TCurrentUser,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.employeeRepository.findAllNotMeWithUnit(
			parentId,
			user,
			query,
		);
	}

	async findArchivedWithUnit(
		parentId: string,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.employeeRepository.findArchivedWithUnit(parentId, query);
	}

	async findAllByOrganization(
		organizationId: string,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.employeeRepository.findAllByOrganization(
			organizationId,
			query,
		);
	}

	async uploadUserCSV(itemData: UploadUserDto[], user: TCurrentUser) {
		return await this.employeeRepository.uploadUserCSV(itemData, user);
	}

	async uploadUserCSV2(
		itemData: BulkCreateUsersAndPositionsDto,
		user: TCurrentUser,
		req: any,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const unit = await this.employeeRepository.findUnit(itemData.unitId);
				if (!unit) {
					throw new BadRequestException("unit_not_found");
				}
				const requiresHrApproval =
					(
						await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
							unit.id,
						)
					)?.isApprovalRequiredForPositionChange === true;

				const validationErrors = await this.validateBulkCreateUsersAndPositions(
					itemData,
					{
						manager: queryRunner.manager,
						unit,
					},
				);
				if (validationErrors.length > 0) {
					throw new BadRequestException({
						message: "bulk_upload_validation_failed",
						errors: validationErrors,
					});
				}

				const positionTypes =
					await this.positionTypeService.findAllCommonAndUnit(
						itemData.unitId,
						undefined,
					);

				const batchId = crypto.randomUUID();

				const positions = this.mapRawPositionsToEntities(
					itemData.positions,
					unit.id,
					unit.organizationId,
					unit.key,
					positionTypes.items,
				);

				try {
					await this.employeeRepository.bulkCreatePositions(
						queryRunner.manager,
						positions,
					);

					const employees = await this.mapRawUsersToEntities(
						positions,
						itemData.users,
						unit.id,
						unit.organizationId,
						unit.key,
					);
					const inserted = await this.employeeRepository.bulkUploadUsers(
						queryRunner.manager,
						employees,
					);

					await this.changeRequestService.assignBulkForPositions(
						queryRunner.manager,
						employees.flatMap((employee, index) => {
							const savedEmployee = inserted[index] ?? employee;
							const position = (employee as any).matchedPosition as Position;
							return savedEmployee?.id && position
								? [
										{
											employeeId: savedEmployee.id,
											position,
											requestedByUserId: user.id,
											metadata: { source: "csv-upload", batchId },
										},
									]
								: [];
						}),
						requiresHrApproval,
					);

					try {
						const baseUrl = getRefererDomain(req);
						await Promise.all(
							employees.map(async (emp) => {
								await this.sendOTPNotification(
									{
										email: emp.user.email,
										verificationCode: emp.code,
										userId: emp.user.id,
										phoneNumber: emp.user.phoneNumber,
									},
									EOtpType.SET_PASSWORD,
									queryRunner.manager,
									baseUrl,
									user,
								);
							}),
						);
					} catch (error) {
						console.error("Failed to send OTP notifications:", error);
					}

					return {
						batchId,
						userCount: employees.length,
						pendingHrApproval: requiresHrApproval,
					};
				} catch (error) {
					this.rethrowBulkUploadUniqueViolation(error, itemData.users);
					throw error;
				}
			},
		);
	}

	async associateExistingUsersToPositionsCSV2(
		itemData: BulkCreateUsersAndPositionsDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const unit = await this.employeeRepository.findUnit(itemData.unitId);
				if (!unit) {
					throw new BadRequestException("unit_not_found");
				}
				const requiresHrApproval =
					(
						await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
							unit.id,
						)
					)?.isApprovalRequiredForPositionChange === true;

				const validationErrors = await this.validateBulkCreateUsersAndPositions(
					itemData,
					{
						manager: queryRunner.manager,
						unit,
					},
				);
				if (validationErrors.length > 0) {
					throw new BadRequestException({
						message: "bulk_upload_validation_failed",
						errors: validationErrors,
					});
				}

				const positionTypes =
					await this.positionTypeService.findAllCommonAndUnit(
						itemData.unitId,
						undefined,
					);

				const batchId = crypto.randomUUID();

				const positions = this.mapRawPositionsToEntities(
					itemData.positions,
					unit.id,
					unit.organizationId,
					unit.key,
					positionTypes.items,
				);

				if (positions.every((p) => !p.parentPosition)) {
					throw new BadRequestException(
						"At least one position must have a parent position defined.",
					);
				}

				try {
					const savedPositions =
						await this.employeeRepository.bulkCreatePositions(
							queryRunner.manager,
							positions,
						);

					const { associated, created, missing } =
						await this.linkUsersToPositions(
							queryRunner.manager,
							itemData.users,
							savedPositions,
							unit.id,
							unit.key,
							unit.organizationId,
							user.id,
							batchId,
							requiresHrApproval,
						);

					if (missing.length > 0) {
						console.log(
							"associateExistingUsersToPositionsCSV2 missing:",
							missing,
						);
					}

					return {
						batchId,
						positionsCreated: savedPositions.length,
						associated,
						created,
						missing,
						pendingHrApproval: requiresHrApproval,
					};
				} catch (error) {
					this.rethrowBulkUploadUniqueViolation(error, itemData.users);
					throw error;
				}
			},
		);
	}

	private async validateBulkCreateUsersAndPositions(
		itemData: BulkCreateUsersAndPositionsDto,
		context: {
			manager: EntityManager;
			unit: Pick<Unit, "id" | "key" | "organizationId">;
		},
	): Promise<BulkUploadValidationError[]> {
		const errors: BulkUploadValidationError[] = [];
		const positionRows = new Map<string, number[]>();
		const positionLabels = new Map<string, string>();
		const emailRows = new Map<string, number[]>();
		const emailLabels = new Map<string, string>();
		const phoneRows = new Map<string, number[]>();
		const phoneLabels = new Map<string, string>();
		const usernameRows = new Map<string, number[]>();
		const usernameLabels = new Map<string, string>();
		const uploadedPositionKeys = new Set<string>();

		const pushError = (
			error: Omit<BulkUploadValidationError, "code"> & { code: string },
		) => {
			errors.push({
				...error,
				message: error.message ?? this.getBulkUploadErrorMessage(error),
				value: error.value ?? null,
			});
		};

		for (const [index, position] of itemData.positions.entries()) {
			const row = index + 1;
			const normalizedPosition = this.normalizePositionKey(position.Position);
			uploadedPositionKeys.add(normalizedPosition);
			positionLabels.set(normalizedPosition, position.Position.trim());

			const rows = positionRows.get(normalizedPosition) ?? [];
			rows.push(row);
			positionRows.set(normalizedPosition, rows);
		}

		for (const [normalizedPosition, rows] of positionRows.entries()) {
			if (rows.length > 1) {
				for (const row of rows) {
					pushError({
						rowType: "position",
						row,
						field: "Position",
						code: "position_duplicate_in_file",
						value: positionLabels.get(normalizedPosition) ?? normalizedPosition,
					});
				}
			}
		}

		for (const [index, position] of itemData.positions.entries()) {
			const row = index + 1;
			const reportsTo = this.normalizePositionKey(position.ReportsTo);

			if (reportsTo && !uploadedPositionKeys.has(reportsTo)) {
				pushError({
					rowType: "position",
					row,
					field: "ReportsTo",
					code: "reports_to_not_found",
					value: position.ReportsTo?.trim() ?? null,
				});
			}
		}

		const emails = itemData.users
			.map((user) => this.normalizeEmail(user.Email))
			.filter(Boolean);
		const phoneNumbers = itemData.users
			.map((user) => this.normalizePhone(user.PhoneNumber))
			.filter(Boolean);
		const usernames = itemData.users
			.map((user) => this.normalizeUsername(user.Username))
			.filter(Boolean);

		const existingUsers = await this.findExistingUsersForBulkUpload(
			context.manager,
			{ emails, phoneNumbers, usernames },
		);

		const existingEmails = new Set(
			existingUsers.map((user) => this.normalizeEmail(user.email)),
		);
		const existingPhones = new Set(
			existingUsers.map((user) => this.normalizePhone(user.phoneNumber)),
		);
		const existingUsernames = new Set(
			existingUsers.map((user) => this.normalizeUsername(user.username)),
		);

		for (const [index, user] of itemData.users.entries()) {
			const row = index + 1;
			const normalizedEmail = this.normalizeEmail(user.Email);
			const normalizedPhone = this.normalizePhone(user.PhoneNumber);
			const normalizedUsername = this.normalizeUsername(user.Username);
			const normalizedPosition = this.normalizePositionKey(user.Position);

			if (!uploadedPositionKeys.has(normalizedPosition)) {
				pushError({
					rowType: "user",
					row,
					field: "Position",
					code: "position_not_found_in_uploaded_positions",
					value: user.Position?.trim() ?? null,
				});
			}

			if (normalizedEmail) {
				const emailList = emailRows.get(normalizedEmail) ?? [];
				emailList.push(row);
				emailRows.set(normalizedEmail, emailList);
				if (!emailLabels.has(normalizedEmail)) {
					emailLabels.set(normalizedEmail, user.Email.trim());
				}
			}

			if (normalizedPhone) {
				const phoneList = phoneRows.get(normalizedPhone) ?? [];
				phoneList.push(row);
				phoneRows.set(normalizedPhone, phoneList);
				if (!phoneLabels.has(normalizedPhone)) {
					phoneLabels.set(normalizedPhone, user.PhoneNumber);
				}
			}

			if (normalizedUsername) {
				const usernameList = usernameRows.get(normalizedUsername) ?? [];
				usernameList.push(row);
				usernameRows.set(normalizedUsername, usernameList);
				if (!usernameLabels.has(normalizedUsername)) {
					usernameLabels.set(normalizedUsername, user.Username.trim());
				}
			}

			if (normalizedEmail && existingEmails.has(normalizedEmail)) {
				pushError({
					rowType: "user",
					row,
					field: "Email",
					code: "email_already_exists",
					value: user.Email.trim(),
				});
			}

			if (normalizedPhone && existingPhones.has(normalizedPhone)) {
				pushError({
					rowType: "user",
					row,
					field: "PhoneNumber",
					code: "phone_number_already_exists",
					value: user.PhoneNumber,
				});
			}

			if (normalizedUsername && existingUsernames.has(normalizedUsername)) {
				pushError({
					rowType: "user",
					row,
					field: "Username",
					code: "username_already_exists",
					value: user.Username.trim(),
				});
			}
		}

		for (const [normalized, rows] of emailRows.entries()) {
			if (rows.length > 1) {
				for (const row of rows) {
					pushError({
						rowType: "user",
						row,
						field: "Email",
						code: "duplicate_email_in_file",
						value: emailLabels.get(normalized) ?? normalized,
					});
				}
			}
		}

		for (const [normalized, rows] of phoneRows.entries()) {
			if (rows.length > 1) {
				for (const row of rows) {
					pushError({
						rowType: "user",
						row,
						field: "PhoneNumber",
						code: "duplicate_phone_number_in_file",
						value: phoneLabels.get(normalized) ?? normalized,
					});
				}
			}
		}

		for (const [normalized, rows] of usernameRows.entries()) {
			if (rows.length > 1) {
				for (const row of rows) {
					pushError({
						rowType: "user",
						row,
						field: "Username",
						code: "duplicate_username_in_file",
						value: usernameLabels.get(normalized) ?? normalized,
					});
				}
			}
		}

		await this.enforceEmployeeCapacity(itemData, context.manager, errors);

		return errors;
	}

	private async linkUsersToPositions(
		manager: EntityManager,
		users: UploadUsersDto[],
		savedPositions: Position[],
		unitId: string,
		unitKey: string,
		organizationId: string,
		requestedByUserId: string,
		batchId: string,
		requiresHrApproval: boolean,
	): Promise<{
		associated: number;
		created: number;
		missing: { email: string; reason: string }[];
	}> {
		const emails = users.map((u) => u.Email.toLowerCase());

		const existingEmployees = await this.employeeRepository.findByEmails(
			manager,
			emails,
		);

		const emailToEmployee = new Map(
			existingEmployees.map((e) => [e.user.email.toLowerCase(), e]),
		);

		const missing: { email: string; reason: string }[] = [];
		const newEmployees: Array<{
			employee: Employee;
			matchedPosition: Position;
		}> = [];
		const assignments: Array<{ employeeId: string; position: Position }> = [];
		let associated = 0;

		for (const userData of users) {
			const email = userData.Email.toLowerCase();

			const positionKey = `${unitKey}/${userData.Position.trim().toLowerCase().replace(/\s+/g, "-")}`;
			const matchedPosition = savedPositions.find((p) => p.key === positionKey);

			if (!matchedPosition) {
				missing.push({
					email,
					reason: `position_not_found:${userData.Position}`,
				});
				continue;
			}

			const existingEmployee = emailToEmployee.get(email);

			if (existingEmployee) {
				assignments.push({
					employeeId: existingEmployee.id,
					position: matchedPosition,
				});
				associated++;
			} else {
				const newUser = new User();
				newUser.name = {
					en: `${userData.EnglishFirstName} ${userData.EnglishLastName}`,
					am: `${userData.AmharicFirstName} ${userData.AmharicLastName}`,
				};
				newUser.username = userData.Username;
				newUser.email = userData.Email;
				newUser.phoneNumber = userData.PhoneNumber;

				const employee = new Employee();
				employee.name = newUser.name;
				employee.user = newUser;
				employee.unitId = unitId;
				employee.organizationId = organizationId;
				employee.status = EEmployeeStatus.PENDING;
				employee.isCurrent = true;
				newUser.employee = [employee];

				newEmployees.push({ employee, matchedPosition });
			}
		}

		if (newEmployees.length > 0) {
			const saved = await this.employeeRepository.bulkUploadUsers(
				manager,
				newEmployees.map((entry) => entry.employee),
			);
			assignments.push(
				...saved.flatMap((employee, index) => {
					const position = newEmployees[index]?.matchedPosition;
					return employee?.id && position
						? [{ employeeId: employee.id, position }]
						: [];
				}),
			);
		}

		await this.changeRequestService.assignBulkForPositions(
			manager,
			assignments.map((assignment) => ({
				...assignment,
				requestedByUserId,
				metadata: { source: "csv-associate", batchId },
			})),
			requiresHrApproval,
		);

		return {
			associated,
			created: newEmployees.length,
			missing,
		};
	}

	async upsertPositionsCSV2(itemData: BulkUpsertPositionsDto) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const unit = await this.employeeRepository.findUnit(itemData.unitId);
				if (!unit) {
					throw new BadRequestException("unit_not_found");
				}

				const positionTypes =
					await this.positionTypeService.findAllCommonAndUnit(
						itemData.unitId,
						undefined,
					);
				const positions = this.mapRawPositionsToEntities(
					itemData.positions,
					unit.id,
					unit.organizationId,
					unit.key,
					positionTypes.items,
				);

				return await this.positionRepository.bulkCreatePositions(
					queryRunner.manager,
					positions,
				);
			},
		);
	}

	private async enforceEmployeeCapacity(
		itemData: BulkCreateUsersAndPositionsDto,
		manager: EntityManager,
		errors?: BulkUploadValidationError[],
	) {
		const { employeeCount, globalConfig } =
			await this.employeeRepository.getUnitConfig(itemData.unitId, manager);

		if (
			globalConfig?.numberOfEmployeesPerUnit !== null &&
			employeeCount + itemData.users.length >
				globalConfig?.numberOfEmployeesPerUnit
		) {
			if (errors) {
				errors.push({
					rowType: "global",
					field: "Users",
					code: "unit_employee_limit_reached",
					value: String(globalConfig.numberOfEmployeesPerUnit),
					message: `This upload would exceed the unit's employee limit of ${globalConfig.numberOfEmployeesPerUnit}. Remove some users and try again.`,
				});
				return;
			}
			throw new BadRequestException(
				`unit_employee_limit_reached:${globalConfig.numberOfEmployeesPerUnit}`,
			);
		}
	}

	async exportUsersAndPositions(
		unitId: string,
	): Promise<BulkCreateUsersAndPositionsResponseDto> {
		const unit = await this.employeeRepository.findUnit(unitId);

		const positions = await this.positionRepository.findAllForExport(unitId);
		const users = await this.employeeRepository.findEmployeesForExport(unitId);

		const positionDtos = positions.map((pos) => {
			let key = pos.key;
			// Remove unitKey and slash from the beginning of the key
			if (key.startsWith(`${unit.key}/`)) {
				key = key.slice(unit.key.length + 1);
			}
			return {
				Position: pos.name.en,
				AmharicPosition: pos.name.am,
				ReportsTo: pos.parentPosition?.name.en ?? null,
				PositionType: pos.positionType?.key ?? null,
				key,
			};
		});

		const userDtos = users.flatMap((emp) =>
			emp.employeePositions
				.filter((ep) => ep.isCurrent)
				.map((ep) => ({
					EnglishFirstName: emp.user.name.en.split(" ")[0],
					EnglishLastName: emp.user.name.en.split(" ")[1] ?? "",
					AmharicFirstName: emp.user.name.am.split(" ")[0],
					AmharicLastName: emp.user.name.am.split(" ")[1] ?? "",
					Position: ep.position?.name.en,
					PhoneNumber: emp.user.phoneNumber,
					Username: emp.user.username,
					Email: emp.user.email,
				})),
		);

		return { positions: positionDtos, users: userDtos };
	}

	private async mapRawUsersToEntities(
		positions: Position[],
		usersData: UploadUsersDto[],
		unitId: string,
		organizationId: string,
		unitKey: string,
	): Promise<(Employee & { code: string })[]> {
		const employees: (Employee & { code: string })[] = [];

		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		for (const userData of usersData) {
			const positionKey = userData.Position?.trim()
				.toLowerCase()
				.replace(/\s+/g, "-");
			const matchedPosition = positions.find(
				(p) => p.key === `${unitKey}/${positionKey}`,
			);

			if (!matchedPosition) {
				throw new BadRequestException({
					message: "position_not_found_in_uploaded_positions",
					errors: [
						{
							rowType: "user",
							field: "Position",
							code: "position_not_found_in_uploaded_positions",
							value: userData.Position,
						},
					],
				});
			}

			const userVerification = new UserVerification();
			userVerification.expiresAt = new Date(
				Date.now() + expiryMinutes * 60 * 1000,
			);
			const code = generateRandomString(6);
			userVerification.isUsed = false;
			userVerification.verificationCode = await hashPassword(code);
			userVerification.otpType = EOtpType.SET_PASSWORD;
			// Create User
			const user = new User();
			user.name = {
				en: `${userData.EnglishFirstName} ${userData.EnglishLastName}`,
				am: `${userData.AmharicFirstName} ${userData.AmharicLastName}`,
			};
			user.username = userData.Username;
			user.email = userData.Email;
			user.phoneNumber = userData.PhoneNumber;
			user.userVerifications = [userVerification];
			// Create Employee
			const employee = new Employee();
			employee.name = user.name;
			employee.user = user;
			// employee.userId will be set by DB after saving user, so optional here
			employee.unitId = unitId;
			employee.organizationId = organizationId;
			employee.status = EEmployeeStatus.PENDING;
			employee.isCurrent = true;

			user.employee = [employee];

			employees.push({ ...employee, code, matchedPosition } as any);
		}

		return employees;
	}

	private mapRawPositionsToEntities(
		positions: UploadPositionsDto[],
		unitId: string,
		organizationId: string,
		unitKey: string,
		positionTypes: PositionType[] = [],
	): Position[] {
		const keyMap = new Map<string, Position>();

		// First pass: create Position objects and assign keys
		for (const raw of positions) {
			const normalizedPosition = this.normalizePositionKey(raw.Position);
			const key = raw.Position.trim().toLowerCase().replace(/\s+/g, "-");

			const position = new Position();
			position.key = `${unitKey}/${key}`;
			position.name = {
				en: raw.Position,
				am: raw.AmharicPosition,
			};
			position.unitId = unitId;
			position.organizationId = organizationId;
			position.positionTypeId = this.resolvePositionTypeId(
				raw.PositionType,
				positionTypes,
			);

			keyMap.set(normalizedPosition, position);
		}

		// Second pass: assign parentPositionId
		for (const raw of positions) {
			const current = keyMap.get(this.normalizePositionKey(raw.Position));
			const reportsTo = this.normalizePositionKey(raw.ReportsTo);

			if (reportsTo && keyMap.has(reportsTo)) {
				current.parentPosition = keyMap.get(reportsTo);
			} else if (reportsTo && !keyMap.has(reportsTo)) {
				throw new BadRequestException({
					message: "reports_to_not_found",
					errors: [
						{
							rowType: "position",
							field: "ReportsTo",
							code: "reports_to_not_found",
							value: reportsTo,
						},
					],
				});
			}
		}

		return Array.from(keyMap.values());
	}

	private getBulkUploadErrorMessage(
		error: Pick<BulkUploadValidationError, "code" | "field" | "value">,
	): string {
		const value = error.value ? ` “${error.value}”` : "";

		switch (error.code) {
			case "position_duplicate_in_file":
				return `The position${value} is listed more than once in the Positions file.`;
			case "reports_to_not_found":
				return `The supervisor position${value} is not listed in the Positions file.`;
			case "position_not_found_in_uploaded_positions":
				return `The position${value} is not listed in the Positions file.`;
			case "email_already_exists":
				return `The email address${value} is already used by an existing account.`;
			case "phone_number_already_exists":
				return `The phone number${value} is already used by an existing account.`;
			case "username_already_exists":
				return `The username${value} is already used by an existing account.`;
			case "duplicate_email_in_file":
				return `The email address${value} is used more than once in the Users file.`;
			case "duplicate_phone_number_in_file":
				return `The phone number${value} is used more than once in the Users file.`;
			case "duplicate_username_in_file":
				return `The username${value} is used more than once in the Users file.`;
			default:
				return `Please correct the ${error.field}${value} and try again.`;
		}
	}

	private async findExistingUsersForBulkUpload(
		manager: EntityManager,
		payload: {
			emails: string[];
			phoneNumbers: string[];
			usernames: string[];
		},
	): Promise<Pick<User, "email" | "phoneNumber" | "username">[]> {
		const { emails, phoneNumbers, usernames } = payload;
		if (!emails.length && !phoneNumbers.length && !usernames.length) {
			return [];
		}

		const qb = manager
			.getRepository(User)
			.createQueryBuilder("user")
			.select(["user.email", "user.phoneNumber", "user.username"]);

		const parts: string[] = [];
		if (emails.length) {
			parts.push("LOWER(user.email) IN (:...emails)");
		}
		if (phoneNumbers.length) {
			parts.push("user.phone_number IN (:...phoneNumbers)");
		}
		if (usernames.length) {
			parts.push("LOWER(user.username) IN (:...usernames)");
		}

		return qb
			.where(`(${parts.join(" OR ")})`, {
				emails,
				phoneNumbers,
				usernames,
			})
			.getMany();
	}

	private rethrowBulkUploadUniqueViolation(
		error: unknown,
		users: UploadUsersDto[],
	): void {
		const driverError =
			error instanceof QueryFailedError
				? (
						error as QueryFailedError & {
							driverError?: { code?: string; detail?: string };
						}
					).driverError
				: (error as { driverError?: { code?: string; detail?: string } })
						?.driverError;

		if (driverError?.code !== "23505") {
			return;
		}

		const parsed = parseUniqueViolation(driverError.detail);
		if (!parsed) {
			return;
		}

		const columnToField: Record<
			string,
			{ field: "Email" | "PhoneNumber" | "Username"; code: string }
		> = {
			email: { field: "Email", code: "email_already_exists" },
			phone_number: {
				field: "PhoneNumber",
				code: "phone_number_already_exists",
			},
			username: { field: "Username", code: "username_already_exists" },
		};

		const mapped = columnToField[parsed.column];
		if (!mapped) {
			return;
		}

		const normalizedValue =
			mapped.field === "Email"
				? this.normalizeEmail(parsed.value)
				: mapped.field === "PhoneNumber"
					? this.normalizePhone(parsed.value)
					: this.normalizeUsername(parsed.value);

		const matchingErrors: BulkUploadValidationError[] = [];
		for (const [index, user] of users.entries()) {
			const rowValue =
				mapped.field === "Email"
					? this.normalizeEmail(user.Email)
					: mapped.field === "PhoneNumber"
						? this.normalizePhone(user.PhoneNumber)
						: this.normalizeUsername(user.Username);

			if (rowValue && rowValue === normalizedValue) {
				matchingErrors.push({
					rowType: "user",
					row: index + 1,
					field: mapped.field,
					code: mapped.code,
					value:
						mapped.field === "Email"
							? user.Email.trim()
							: mapped.field === "PhoneNumber"
								? user.PhoneNumber
								: user.Username.trim(),
				});
			}
		}

		if (matchingErrors.length === 0) {
			matchingErrors.push({
				rowType: "user",
				field: mapped.field,
				code: mapped.code,
				value: parsed.value,
			});
		}

		for (const matchingError of matchingErrors) {
			matchingError.message = this.getBulkUploadErrorMessage(matchingError);
		}

		throw new BadRequestException({
			message: "bulk_upload_validation_failed",
			errors: matchingErrors,
		});
	}

	private normalizeText(value?: string | null): string {
		return value?.toLowerCase().trim().replace(/\s+/g, " ") ?? "";
	}

	private normalizePositionKey(value?: string | null): string {
		return this.normalizeText(value);
	}

	private normalizeEmail(value?: string | null): string {
		return value?.toLowerCase().trim() ?? "";
	}

	private normalizePhone(value?: string | null): string {
		return value?.trim() ?? "";
	}

	private normalizeUsername(value?: string | null): string {
		return value?.replace(/\s+/g, "").toLowerCase().trim() ?? "";
	}

	private resolvePositionTypeId(
		positionType: string | undefined,
		positionTypes: PositionType[],
	): string | null {
		const normalizedPositionType = this.normalizeText(positionType);
		if (!normalizedPositionType) {
			return null;
		}

		const matchedPositionType = positionTypes.find(
			(pt) => this.normalizeText(pt?.key) === normalizedPositionType,
		);
		if (!matchedPositionType) {
			throw new BadRequestException(`position_type_not_found:${positionType}`);
		}

		return matchedPositionType.id;
	}

	private async sendOTPNotification(
		payload: {
			email: string;
			verificationCode: string;
			userId: string;
			phoneNumber: string;
		},
		type: EOtpType,
		manager: EntityManager,
		baseUrl: string,
		senderUser?: TCurrentUser,
	) {
		const otpLink = generateOTPMessage({
			email: payload.email,
			otp: payload.verificationCode,
			userId: payload.userId,
			type,
			baseUrl,
		});
		await Promise.all([
			this.notificationService.sendNotification(
				[
					{
						appKey: "SmartOffice:IAM",
						channel: ENotificationChannel.SMS,
						recipientPhoneNumber: payload.phoneNumber,
						subject: { am: otpLink },
						content: { am: otpLink },
						recipientId: senderUser?.id,
						recipientName:
							senderUser?.name?.am ||
							senderUser?.name?.en ||
							senderUser?.username ||
							"Self Initiated",
					},
				],
				manager,
			),
		]);

		return otpLink;
	}

	async getMyUnitPendingEmployees(
		user: TCurrentUser,
		query: QueryParamsDto<Employee>,
	) {
		return this.employeeRepository.findPendingByUnit(
			user.employee.unitId,
			query,
		);
	}

	async generateVerificationCodesForEmployees(
		employeeIds: string[],
		user: TCurrentUser,
		req: any,
	) {
		return this.generateAndSendOtpForEmployees(
			user.employee.unitId,
			req,
			employeeIds,
		);
	}

	async sendVerificationToMyUnitPending(unitId: string, req: any) {
		return this.generateAndSendOtpForEmployees(unitId, req);
	}

	private async generateAndSendOtpForEmployees(
		unitId: string,
		req: any,
		employeeIds?: string[],
	) {
		return this.transactionService.executeInTransaction(async (queryRunner) => {
			const manager = queryRunner.manager;

			const employees =
				await this.employeeRepository.findEmployeesWithUsersByIds(
					unitId,
					manager,
					employeeIds,
				);

			const userIds = employees.map((e) => e.userId);
			const expiryMinutes = Number.parseInt(
				process.env.INVITATION_EXPIRY_DATE ?? "30",
				10,
			);

			const codesData = await Promise.all(
				employees.map(async (emp) => {
					const code = generateRandomString(6);
					return {
						userId: emp.userId,
						phoneNumber: emp.user.phoneNumber,
						email: emp.user.email,
						code,
						hashed: await hashPassword(code),
					};
				}),
			);

			await this.employeeRepository.invalidateUserVerifications(
				manager,
				userIds,
			);

			await this.employeeRepository.bulkCreateVerifications(
				manager,
				codesData.map((d) => ({
					userId: d.userId,
					verificationCode: d.hashed,
					expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
					otpType: EOtpType.SET_PASSWORD,
				})),
			);

			const baseUrl = getRefererDomain(req);
			const smsPayloads = codesData.map((d) => ({
				appKey: "SmartOffice:IAM",
				channel: ENotificationChannel.SMS,
				recipientPhoneNumber: d.phoneNumber,
				subject: {
					am: generateOTPMessage({
						email: d.email,
						otp: d.code,
						userId: d.userId,
						type: EOtpType.SET_PASSWORD,
						baseUrl,
					}),
				},
				content: {
					am: generateOTPMessage({
						email: d.email,
						otp: d.code,
						userId: d.userId,
						type: EOtpType.SET_PASSWORD,
						baseUrl,
					}),
				},
				recipientId: d.userId,
				recipientName: d.email,
			}));
			await this.notificationService.sendNotification(smsPayloads, manager);
		});
	}

	async deactivateEmployee(id: string) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.employeeRepository.deactivateEmployee(
					queryRunner.manager,
					id,
				);
			},
		);
	}

	async activateEmployee(id: string) {
		return await this.employeeRepository.update(id, {
			isCurrent: true,
			status: EEmployeeStatus.ACCEPTED,
		});
	}

	async getUnassignedUsers(query: QueryParamsDto<User>) {
		return await this.employeeRepository.getUnassignedUsers(query);
	}

	async getScopedEmployees(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		const positionConfiguration =
			await this.positionConfigurationRepository.findPositionConfigurationByPositionId(
				user.employee.position.id,
			);

		let positionScopeToFetch: PositionScopeToFetch = PositionScopeToFetch.ALL;
		if (!positionConfiguration?.positionScopeToFetch) {
			const unitConfiguration =
				await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
					user.employee.unitId,
				);
			if (unitConfiguration?.positionScopeToFetch) {
				positionScopeToFetch = unitConfiguration.positionScopeToFetch;
			}
		} else {
			positionScopeToFetch = positionConfiguration.positionScopeToFetch;
		}
		switch (positionScopeToFetch) {
			case PositionScopeToFetch.ALL:
				return await this.getEmployeesParallelAndBelow(user, query);
			case PositionScopeToFetch.IMMEDIATE_CHILD:
				return await this.getImmediateChildEmployees(user, query);
			case PositionScopeToFetch.PARALLEL_WITH_IMMEDIATE_CHILD:
				return await this.getParallelAndImmediateChildEmployees(user, query);
		}
	}

	async getEmployeesParallelAndBelow(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.employeeRepository.findEmployeesParallelAndBelow(
			user,
			query,
		);
	}

	async getImmediateChildEmployees(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
		positionId?: string,
	) {
		return await this.employeeRepository.findImmediateChildEmployees(
			user,
			query,
			positionId,
		);
	}

	async getParallelAndImmediateChildEmployees(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.employeeRepository.findParallelAndImmediateChildEmployees(
			user,
			query,
		);
	}

	async findPositionsByEmployeeId(
		employeeId: string,
		query: QueryParamsDto<Position>,
	) {
		return await this.employeeRepository.findPositionsByEmployeeId(
			employeeId,
			query,
		);
	}
}
