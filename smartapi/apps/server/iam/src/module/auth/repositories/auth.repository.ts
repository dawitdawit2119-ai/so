import { BadRequestException, Injectable } from "@nestjs/common";
import { User } from "@/so/entities/iam/user/user.entity";
import { EntityManager, In, IsNull, MoreThan, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import {
	InitialETradeResetPasswordDto,
	SignupDto,
	UpdateProfileDto,
	VerifyPhoneNumberDto,
} from "../dtos/auth.dto";
import { DataSource } from "typeorm";
import { UserCredential } from "@/so/entities/iam/user/user-credential.entity";
import {
	EUserStatus,
	ESessionStatus,
	EUserType,
	EUserVerifiedBy,
} from "@/so/utils/enums/user.enum";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { hashPassword, verifyPassword } from "@/so/utils/argon";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { generateRandomNumber, generateRandomString } from "@/so/utils/random";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { Session } from "@/so/entities/iam/user/session.entity";
import {
	TCurrentTokenUser,
	TCurrentUser,
} from "@/so/modules/auth/types/current-user.type";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { findIdFromSeedByKey } from "src/db/seed/seed-extractor";
import { seedRoles } from "src/db/seed/role.seed";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { EOrganizationStatus } from "@/so/utils/enums/statuses/orgnization-status.enum";
import { safeSave } from "@/so/modules/mezgeb";
import { getFindUserForLoginSql } from "./sql/find-user-for-login.sql";
import { getFindUserForProviderLoginSql } from "./sql/find-user-for-provider-login.sql";
@Injectable()
export class AuthRepository {
	constructor(
		@InjectRepository(User)
		private readonly userRepo: Repository<User>,
		private dataSource: DataSource,
	) {}

	async incrementAttemptCount(verificationId: string) {
		await this.dataSource
			.getRepository(UserVerification)
			.increment({ id: verificationId }, "attemptCount", 1);
	}

	async createUniqueVerificationCode(
		manager: EntityManager,
		userType: EUserType,
		expiryMinutes: number,
		maxAttempts = 5,
	): Promise<UserVerification & { code: string }> {
		const repository = manager.getRepository(UserVerification);

		for (let attempt = 0; attempt < maxAttempts; attempt++) {
			const code =
				userType === EUserType.EMPLOYEE
					? generateRandomString(6)
					: generateRandomNumber(6);

			const existing = await repository.findOne({
				where: {
					verificationCode: code,
					isUsed: false,
					expiresAt: MoreThan(new Date()),
				},
			});

			if (!existing) {
				const verification = repository.create({
					isUsed: false,
					expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
					verificationCode: await hashPassword(code),
					otpType: EOtpType.VERIFY_PHONE_NUMBER,
				});
				return { ...verification, code: code };
			}
		}

		throw new Error(
			"Failed to generate unique verification code after several attempts",
		);
	}

	async saveOtpForMfa(userId: string, otp: string, manager: EntityManager) {
		const expiryMinutes = Number.parseInt(
			process.env.MFA_OTP_EXPIRY_DATE ?? "10",
			10,
		);

		const verification = manager.getRepository(UserVerification).create({
			isUsed: false,
			expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
			verificationCode: await hashPassword(otp),
			otpType: EOtpType.MFA_LOGIN,
			userId,
		});

		await manager.getRepository(UserVerification).insert(verification);

		return verification;
	}

	async createNewAccount(payload: SignupDto, manager: EntityManager) {
		// const credentials = manager.getRepository(UserCredential).create({
		// 	isActive: true,
		// 	password: payload.password,
		// });
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const verificationCode = await this.createUniqueVerificationCode(
			manager,
			payload.userType,
			expiryMinutes,
		);

		const phoneNumber = process.env.APPEND_RANDOM_KEY_ON_PHONE_NUMBER
			? `${payload.phoneNumber}-${generateRandomString(4)}`
			: payload.phoneNumber;

		const user = manager.getRepository(User).create({
			email: payload.email,
			name: payload.name,
			username: payload.username,
			userType: payload.userType,
			status: EUserStatus.PENDING,
			phoneNumber: phoneNumber,
			hasSetPassword: false,
			isPhoneNumberVerified: false,
			isActive: false,
			// userCredentials: [credentials],
			userVerifications: [verificationCode],
			userRoles: [],
		});

		await manager.save(user);

		user.phoneNumber = payload.phoneNumber;

		return { ...user, code: verificationCode.code };
	}

	async createFaydaNewAccount(payload: SignupDto, manager: EntityManager) {
		const phoneNumber = process.env.APPEND_RANDOM_KEY_ON_PHONE_NUMBER
			? `${payload.phoneNumber}-${generateRandomString(4)}`
			: payload.phoneNumber;

		const user = manager.getRepository(User).create({
			email: payload.email,
			name: payload.name,
			username: phoneNumber,
			userType: payload.userType,
			status: EUserStatus.ACCEPTED,
			phoneNumber: phoneNumber,
			hasSetPassword: false,
			isPhoneNumberVerified: false,
			isActive: true,
			// userCredentials: [credentials],
			userVerifications: [],
			userRoles: [],
			verifiedBy: EUserVerifiedBy.FAYDA,
			metadata: payload.metadata,
		});

		await manager.save(user);

		user.phoneNumber = payload.phoneNumber;

		return user;
	}

	async createETradeNewAccount(payload: SignupDto, manager: EntityManager) {
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const verificationCode = await this.createUniqueVerificationCode(
			manager,
			payload.userType,
			expiryMinutes,
		);

		const phoneNumber = payload.phoneNumber;

		const user = manager.getRepository(User).create({
			email: payload.email,
			name: payload.name,
			username: phoneNumber,
			userType: payload.userType,
			status: EUserStatus.SUBMITTED,
			phoneNumber: phoneNumber,
			hasSetPassword: false,
			isPhoneNumberVerified: false,
			isActive: false,
			// userCredentials: [credentials],
			userVerifications: [verificationCode],
			userRoles: [],
			verifiedBy: EUserVerifiedBy.ETRADE,
			metadata: payload.metadata,
			licenseNo: payload.licenseNo,
			tinNumber: payload.tinNumber,
		});

		await manager.save(user);

		user.phoneNumber = payload.phoneNumber;

		return { user, verificationCode };
	}

	async checkEmailExist(email: string) {
		const emailExists = await this.userRepo.existsBy({ email });

		if (emailExists) {
			throw new BadRequestException("email_already_exists");
		}
	}

	async findUserByEmail(email: string) {
		return await this.userRepo.findOne({
			where: {
				email,
			},
			relations: {
				employee: {
					organization: true,
				},
			},
			select: {
				id: true,
				email: true,
				employee: {
					id: true,
					isCurrent: true,
					organization: {
						id: true,
						status: true,
					},
				},
			},
		});
	}

	async findUserById(id: string) {
		return await this.userRepo.findOne({
			where: {
				id,
			},
			relations: {
				employee: {
					organization: true,
				},
			},
			select: {
				id: true,
				email: true,
				userType: true,
				name: true,
				status: true,
				employee: {
					id: true,
					isCurrent: true,
					organization: {
						id: true,
						status: true,
					},
				},
			},
		});
	}

	async findSession(id: string) {
		return await this.dataSource.getRepository(Session).findOne({
			where: { id },
		});
	}

	private getSessionExpiryTime() {
		return new Date(Date.now() + 60 * 60 * 1000);
	}

	async expireSession(id: string) {
		await this.dataSource.getRepository(Session).update(
			{ id },
			{
				status: ESessionStatus.EXPIRED,
			},
		);
	}

	async refreshSession(id: string) {
		const newExpiryTime = this.getSessionExpiryTime();
		const now = new Date();

		const result = await this.dataSource
			.getRepository(Session)
			.createQueryBuilder()
			.update(Session)
			.setParameter("sessionId", id)
			.setParameter("activeStatus", ESessionStatus.ACTIVE)
			.setParameter("now", now)
			.setParameter("refreshCountIncrement", 1)
			.set({
				expiryTime: newExpiryTime,
				refreshCount: () => `"refresh_count" + :refreshCountIncrement`,
				status: ESessionStatus.ACTIVE,
			})
			.where("id = :sessionId")
			.andWhere("status = :activeStatus")
			.andWhere('"expiry_time" > :now')
			.execute();

		return result.affected ?? 0;
	}

	async useVerification(id: string, manager: EntityManager) {
		await safeSave(
			manager.getRepository(UserVerification),
			{
				id,
			},
			{
				isUsed: true,
			},
		);
	}

	async findLatestVerificationByEmail(email: string) {
		const userVerificationRepo =
			this.dataSource.getRepository(UserVerification);

		return await userVerificationRepo.findOne({
			where: [
				{
					user: {
						email: email,
					},
				},
				{
					user: {
						username: email,
					},
				},
				{
					user: {
						phoneNumber: email,
					},
				},
			],
			order: {
				createdAt: "DESC",
			},
			relations: {
				user: true,
			},
		});
	}

	private async findUserForLoginWithJsonAggregate(
		username: string,
		manager?: EntityManager,
	) {
		const queryRunner = manager ?? this.dataSource;

		const rows = await queryRunner.query(getFindUserForLoginSql(), [
			username,
			EOrganizationStatus.ACTIVE,
		]);

		return rows[0] ?? null;
	}

	async findUserForLogin(username: string, manager?: EntityManager) {
		return await this.findUserForLoginWithJsonAggregate(username, manager);
	}

	async markVerificationAsUsed(id: string, manager: EntityManager) {
		await safeSave(
			manager.getRepository(UserVerification),
			{ id },
			{ isUsed: true },
		);
	}

	async findUserForProviderLogin(identifier: string, manager?: EntityManager) {
		const queryRunner = manager ?? this.dataSource;
		const rows = await queryRunner.query(getFindUserForProviderLoginSql(), [
			identifier,
			EOrganizationStatus.ACTIVE,
		]);
		return rows[0] ?? null;
	}

	async findUserBySharepointId(sharepointId: string) {
		return await this.userRepo.findOne({
			where: {
				sharepointId,
			},
			relationLoadStrategy: "join",
			relations: {
				employee: {
					employeePositions: {
						position: true,
					},
				},
			},
			select: {
				id: true,
				email: true,
				name: true,
			},
		});
	}

	async findCredentialForPrimaryReset(email: string) {
		return Promise.all([
			await this.dataSource.getRepository(UserCredential).findOne({
				where: {
					user: {
						email,
					},
				},
			}),
			await this.dataSource.getRepository(UserVerification).findOne({
				where: {
					user: {
						email: email,
					},
				},
				order: {
					createdAt: "DESC",
				},
			}),
		]);
	}

	async findVerificationForPrimaryReset(email: string, id: string) {
		return await this.dataSource.getRepository(UserVerification).findOne({
			where: [
				{
					user: {
						email: email,
						id,
					},
				},
				{
					user: {
						username: email,
						id,
					},
				},
				{
					user: {
						phoneNumber: email,
						id,
					},
				},
			],
			order: {
				createdAt: "DESC",
			},
		});
	}

	async findUserVerification(phoneNumber: string, email?: string) {
		return await this.dataSource.getRepository(UserVerification).findOne({
			where: {
				user: {
					phoneNumber: phoneNumber,
					email: email,
				},
			},
			order: {
				createdAt: "DESC",
			},
			relations: {
				user: true,
			},
		});
	}

	async findUserForVerification(phoneNumber: string, email?: string) {
		return await this.dataSource.getRepository(User).findOne({
			where: {
				phoneNumber: phoneNumber,
				email: email,
			},
		});
	}

	async verifyPhoneNumber(
		manager: EntityManager,
		payload: VerifyPhoneNumberDto,
	) {
		const user = await manager.getRepository(User).findOne({
			where: {
				phoneNumber: payload.phoneNumber,
				email: payload.email,
			},
			relations: {
				userVerifications: true,
			},
			select: {
				id: true,
				email: true,
				phoneNumber: true,
				userVerifications: {
					id: true,
					verificationCode: true,
					isUsed: true,
					expiresAt: true,
				},
			},
		});

		if (!user) {
			throw new BadRequestException("user_not_found");
		}
		const userVerification = user.userVerifications.find(
			async (uv) =>
				await verifyPassword(payload.verificationCode, uv.verificationCode),
		);
		if (!userVerification) {
			throw new BadRequestException("verification_code_invalid");
		}
		if (userVerification.isUsed) {
			throw new BadRequestException("verification_code_used");
		}
		// if (userVerification.expiresAt < new Date()) {
		// 	throw new BadRequestException("verification_code_expired");
		// }

		await Promise.all([
			safeSave(
				manager.getRepository(UserVerification),
				{
					id: userVerification.id,
				},
				{
					isUsed: true,
				},
			),
			safeSave(
				manager.getRepository(User),
				{
					id: user.id,
				},
				{
					isPhoneNumberVerified: true,
				},
			),
		]);
	}

	async regenerateVerificationCode(
		manager: EntityManager,
		payload: { userId: string; otpType: EOtpType },
	) {
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const otp = generateRandomString(6);
		const verificationCode = manager.getRepository(UserVerification).create({
			isUsed: false,
			expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
			verificationCode: await hashPassword(otp),
			otpType: payload.otpType,
			userId: payload.userId,
		});

		await safeSave(
			manager.getRepository(UserVerification),
			{
				userId: payload.userId,
			},
			{
				isUsed: true,
			},
		);

		await manager.getRepository(UserVerification).insert(verificationCode);

		return { verificationCode, code: otp };
	}

	async changePassword(
		manager: EntityManager,
		userId: string,
		password: string,
	) {
		const now = new Date();
		const amharicChangedAt = await formatEthiopianDateAmharic(now.getTime());

		await safeSave(
			manager.getRepository(UserCredential),
			{
				userId,
				isActive: true,
			},
			{
				isActive: false,
				changedAt: now,
				amharicChangedAt,
			},
		);

		const newCredential = await this.createCredential(
			manager,
			userId,
			password,
		);
		return newCredential;
	}

	async createCredential(
		manager: EntityManager,
		userId: string,
		password: string,
	) {
		const newCredential = manager.getRepository(UserCredential).create({
			amharicChangedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			userId,
			password: await hashPassword(password),
			isActive: true,
		});

		await manager.getRepository(UserCredential).insert(newCredential);
		return newCredential;
	}

	async createSession(
		email: string,
		userId: string,
		user: TCurrentTokenUser,
		device: string,
		manager: EntityManager,
	) {
		const expiryTime = this.getSessionExpiryTime();

		const createdSession = await manager.getRepository(Session).findOne({
			where: { userId, device },
		});

		if (createdSession) {
			await safeSave(
				manager.getRepository(Session),
				{
					id: createdSession.id,
				},
				{
					userInfo: user,
					expiryTime,
					refreshCount: 0,
					status: ESessionStatus.ACTIVE,
				},
			);
			return {
				...createdSession,
				userInfo: user,
				expiryTime,
				refreshCount: 0,
				status: ESessionStatus.ACTIVE,
			};
		}

		const session = manager.getRepository(Session).create({
			id: crypto.randomUUID(),
			email,
			userId: user.id,
			userInfo: user,
			device,
			expiryTime,
			refreshCount: 0,
			status: ESessionStatus.ACTIVE,
		});

		await manager.getRepository(Session).upsert(session, {
			conflictPaths: {
				userId: true,
				device: true,
			},
		});

		return session;
	}

	async createSessionWithManager(
		email: string,
		user: TCurrentTokenUser,
		device: string,
		manager: EntityManager,
	) {
		const expiryTime = this.getSessionExpiryTime();

		const session = manager.getRepository(Session).create({
			id: crypto.randomUUID(),
			email,
			userId: user.id,
			userInfo: user,
			device,
			expiryTime,
			refreshCount: 0,
			status: ESessionStatus.ACTIVE,
		});

		await manager.getRepository(Session).insert(session);
		return session;
	}

	async deleteSession(id: string, manager: EntityManager) {
		const result = await manager.getRepository(Session).update(id, {
			status: ESessionStatus.LOGGED_OUT,
		});
		if (result.affected === 0) {
			throw new BadRequestException("session_not_found");
		}
		return;
	}

	async deleteAllSessions(userId: string, manager: EntityManager) {
		await manager.getRepository(Session).delete({ userId });
		return;
	}

	async deleteMultipleSessions(userIds: string[], manager: EntityManager) {
		await manager.getRepository(Session).delete({ userId: In(userIds) });
		return;
	}

	async updateSetPasswordFlag(
		manager: EntityManager,
		userId: string,
		verificationId: string,
	) {
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					isPhoneNumberVerified: true,
					hasSetPassword: true,
					isActive: true,
				},
			),
			safeSave(
				manager.getRepository(UserVerification),
				{
					id: verificationId,
				},
				{
					isUsed: true,
				},
			),
		]);
		return;
	}

	async updateFaydaSetPasswordFlag(manager: EntityManager, userId: string) {
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					isPhoneNumberVerified: true,
					hasSetPassword: true,
					isActive: true,
				},
			),
		]);
		return;
	}

	async findCredentialForChangePassword(
		userId: string,
		manager: EntityManager,
	) {
		return await manager.getRepository(UserCredential).findOne({
			where: {
				userId,
				isActive: true,
			},
			relations: {
				user: true,
			},
		});
	}

	async updateProfile(
		userId: string,
		payload: UpdateProfileDto,
		manager: EntityManager,
	): Promise<void> {
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					username: payload.username,
					name: payload.name,
					email: payload.email,
					phoneNumber: payload.phoneNumber,
				},
			),
			safeSave(
				manager.getRepository(Employee),
				{ userId },
				{
					name: payload.name,
				},
			),
		]);
	}

	async getUserInfoFromSession(sessionId: string) {
		if (!sessionId) throw new BadRequestException("session_not_found");

		const session = await this.dataSource.getRepository(Session).findOne({
			where: { id: sessionId },
			select: {
				id: true,
				userInfo: true,
			},
		});

		if (!session) throw new BadRequestException("session_not_found");

		return session.userInfo;
	}

	async getUserDetail(id: string) {
		const user = await this.dataSource.getRepository(User).findOne({
			where: {
				id,
			},
			relations: {
				userRoles: {
					role: {
						rolePermissions: {
							permission: true,
						},
					},
				},
				employee: {
					employeePositions: {
						position: {
							positionType: {
								positionTypePermissions: {
									permission: {
										application: true,
									},
								},
							},
							positionPositionTypes: {
								positionType: {
									positionTypePermissions: {
										permission: true,
									},
								},
							},
							positionPermission: {
								permission: {
									application: true,
								},
							},
						},
					},
				},
			},
		});

		return User.toTokenPayload(user);
	}

	async validateAccountExistenceByPhoneNumber(payload: {
		phoneNumber?: string;
	}) {
		const existingUser = await this.userRepo.findOne({
			where: [{ phoneNumber: payload.phoneNumber }],
			select: {
				id: true,
				email: true,
				username: true,
				phoneNumber: true,
			},
		});

		if (!existingUser) return;

		if (payload?.phoneNumber === existingUser.phoneNumber) {
			throw new BadRequestException("phoneNumber_already_exists");
		}
		// if (payload?.phoneNumber === existingUser.phoneNumber) {
		// 	throw new BadRequestException("phone_number_already_exists");
		// }
	}

	async validateAccountExistence(
		payload: {
			email?: string;
			username?: string;
			phoneNumber?: string;
		},
		errorMessage: string = "unable_to_signup",
	) {
		const existingUser = await this.userRepo.findOne({
			where: [
				{ email: payload.email },
				{ username: payload.username },
				{ phoneNumber: payload.phoneNumber },
			],
			select: {
				id: true,
				email: true,
				username: true,
				phoneNumber: true,
			},
		});

		if (!existingUser) return;

		if (payload?.email === existingUser.email) {
			throw new BadRequestException(errorMessage);
		}
		if (payload?.username === existingUser.username) {
			throw new BadRequestException(errorMessage);
		}
		if (payload?.phoneNumber === existingUser.phoneNumber) {
			throw new BadRequestException(errorMessage);
		}
	}

	async createEmployeeForPosition(
		manager: EntityManager,
		itemData: {
			email?: string;
			username?: string;
			organizationId: string;
			unitId: string;
			phoneNumber?: string;
			name: LocaleValidationDto;
		},
		withVerification: boolean,
		userId?: string,
		defaultPassword?: string,
	) {
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const phoneNumber = process.env.APPEND_RANDOM_KEY_ON_PHONE_NUMBER
			? `${itemData.phoneNumber}-${generateRandomString(4)}`
			: itemData.phoneNumber;

		const code = generateRandomString(6);
		const addDefaultPassword = Boolean(defaultPassword);

		const employee = manager.getRepository(Employee).create({
			organizationId: itemData.organizationId,
			name: itemData.name,
			unitId: itemData.unitId,
			userId,
			user: !userId
				? {
						email: itemData.email,
						username: itemData.username,
						phoneNumber: phoneNumber,
						name: itemData.name,
						status: addDefaultPassword
							? EUserStatus.ACCEPTED
							: EUserStatus.PENDING,
						userType: EUserType.EMPLOYEE,
						isPhoneNumberVerified: !!addDefaultPassword,
						hasSetPassword: !!addDefaultPassword,
						isActive: !!addDefaultPassword,
						userCredentials: addDefaultPassword
							? [
									{
										isActive: true,
										password: await hashPassword(defaultPassword),
									},
								]
							: [],
						userVerifications: withVerification
							? [
									{
										isUsed: !!addDefaultPassword,
										expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
										otpType: EOtpType.SET_PASSWORD,
										verificationCode: await hashPassword(code),
									},
								]
							: [],
					}
				: undefined,
		});

		await manager.getRepository(Employee).save(employee);

		return { ...employee, code };
	}

	async activateUser(manager: EntityManager, userId: string) {
		const code = generateRandomString(6);

		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const userVerification = manager.getRepository(UserVerification).create({
			isUsed: false,
			userId,
			expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
			otpType: EOtpType.SET_PASSWORD,
			verificationCode: await hashPassword(code),
		});

		await manager.getRepository(UserVerification).save(userVerification);

		return code;
	}

	async approveFaydaUser(
		manager: EntityManager,
		userId: string,
		status: EUserStatus,
		currentUser: TCurrentUser,
	): Promise<void> {
		const user = await manager.getRepository(User).findOne({
			where: { id: userId },
			select: {
				id: true,
				userType: true,
				status: true,
				userDocuments: {
					id: true,
					status: true,
					documentId: true,
				},
				verifiedBy: true,
			},
			relations: {
				userDocuments: true,
			},
		});
		if (!user) {
			throw new BadRequestException("user_not_found");
		}
		if (user.verifiedBy !== EUserVerifiedBy.FAYDA) {
			throw new BadRequestException("you_are_not_fayda_user");
		}
		if (user.status !== EUserStatus.SUBMITTED) {
			throw new BadRequestException("user_not_in_submitted_status");
		}

		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					status,
					approvedById: currentUser.id,
					isActive: true,
					approvedAt: now,
					localeApprovedAt: {
						am: await formatEthiopianDateAmharic(now.getTime()),
					},
				},
			),
			manager.getRepository(UserRole).insert({
				userId: user.id,
				roleId: findIdFromSeedByKey(seedRoles, ERoleKey.GUEST),
			}),
		]);
	}

	async approveETradeUser(
		manager: EntityManager,
		userId: string,
		status: EUserStatus,
		currentUser: TCurrentUser,
		payload: InitialETradeResetPasswordDto,
	): Promise<void> {
		const user = await manager.getRepository(User).findOne({
			where: { id: userId },
			select: {
				id: true,
				userType: true,
				status: true,
				phoneNumber: true,
				userDocuments: {
					id: true,
					status: true,
					documentId: true,
				},
				userVerifications: {
					id: true,
					verificationCode: true,
					isUsed: true,
					expiresAt: true,
				},
				verifiedBy: true,
			},
			relations: {
				userDocuments: true,
				userVerifications: true,
			},
		});
		if (!user) {
			throw new BadRequestException("user_not_found");
		}
		if (user.verifiedBy !== EUserVerifiedBy.ETRADE) {
			throw new BadRequestException("you_are_not_etrade_user");
		}
		if (user.status !== EUserStatus.SUBMITTED) {
			throw new BadRequestException("user_not_in_submitted_status");
		}
		const userVerification = user.userVerifications.find(
			async (uv) =>
				await verifyPassword(payload.verificationCode, uv.verificationCode),
		);
		if (!userVerification) {
			throw new BadRequestException("verification_code_invalid");
		}
		if (userVerification.isUsed) {
			throw new BadRequestException("verification_code_used");
		}

		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					status,
					isActive: true,
					approvedAt: now,
					localeApprovedAt: {
						am: await formatEthiopianDateAmharic(now.getTime()),
					},
					isPhoneNumberVerified: true,
					hasSetPassword: true,
				},
			),
			manager.getRepository(UserRole).insert({
				userId: user.id,
				roleId: findIdFromSeedByKey(seedRoles, ERoleKey.GUEST),
			}),
			safeSave(
				manager.getRepository(UserVerification),
				{
					id: userVerification.id,
				},
				{
					isUsed: true,
				},
			),
		]);
	}
}
