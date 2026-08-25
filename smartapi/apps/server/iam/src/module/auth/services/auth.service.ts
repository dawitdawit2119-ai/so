import {
	BadRequestException,
	Inject,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { AuthRepository } from "../repositories/auth.repository";
import {
	ChangePasswordDto,
	InitialResetPasswordDto,
	LoginDto,
	MFALoginDto,
	RegenerateInvitationCodeDto,
	SignupDto,
	UpdateProfileDto,
	VerifyPhoneNumberDto,
} from "../dtos/auth.dto";
import { verifyPassword } from "@/so/utils/argon";
import { generateRefreshToken, generateToken } from "@/so/utils/token";
import { User } from "@/so/entities/iam/user/user.entity";
import {
	TCurrentUser,
	TRefreshTokenBody,
} from "@/so/modules/auth/types/current-user.type";
import { DataSource, EntityManager } from "typeorm";
import { EOrganizationStatus } from "@/so/utils/enums/statuses/orgnization-status.enum";
import { generateOTPMessage } from "src/util/otp";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { EUserType } from "@/so/utils/enums/user.enum";
import { REQUEST } from "@nestjs/core";
import { Request } from "express";
import { generateRandomNumber } from "@/so/utils/random";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ESessionStatus } from "@/so/utils/enums/user.enum";
import { getRefererDomain } from "@/so/utils/services/domain";
import { SystemConfigurationRepository } from "../../system-configuration/repositories/system-configuration.repository";

@Injectable()
export class AuthService {
	constructor(
		private readonly authRepository: AuthRepository,
		private readonly dataSource: DataSource,
		private readonly notificationService: NotificationService,
		private readonly transactionService: TransactionService,
		private readonly systemConfigRepository: SystemConfigurationRepository,
		@Inject(REQUEST) private readonly request: Request,
	) {}

	async signup(payload: SignupDto, req: Request) {
		if (payload.userType === EUserType.EMPLOYEE) {
			throw new BadRequestException("unable_to_sign_up");
		}

		return await this.dataSource.manager.transaction(async (manager) => {
			await this.authRepository.validateAccountExistence({
				email: payload.email,
				username: payload.username,
				phoneNumber: payload.phoneNumber,
			});

			// payload.password = await hashPassword(payload.password);

			const user = await this.authRepository.createNewAccount(payload, manager);

			const session = await this.authRepository.createSession(
				payload.email,
				user.id,
				User.toTokenPayload(user),
				this.getClientIp() || "Unknown device",
				manager,
			);

			const config = await this.systemConfigRepository.getConfig();
			const { token, refreshToken } = this.generateToken(
				{ id: session.id },
				config?.sessionTimeout,
			);

			const baseUrl = getRefererDomain(req);
			const otp = await this.sendOTPNotification(
				{
					email: user.email,
					verificationCode: user.code,
					userId: user.id,
					phoneNumber: user.phoneNumber,
				},
				EOtpType.VERIFY_PHONE_NUMBER,
				manager,
				baseUrl,
				{ id: user.id } as TCurrentUser,
			);

			return { token, refreshToken };
		});
	}

	async login(payload: LoginDto, req: Request) {
		return await this.dataSource.manager.transaction(async (manager) => {
			const user = await this.authRepository.findUserForLogin(payload.email);

			if (!user) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (!user.isActive) {
				throw new BadRequestException("unable_to_log_in");
			}

			// if (!user.employee.length) {
			// 	throw new BadRequestException("unable_to_log_in");
			// }

			const employee = user.employee[0];

			if (
				employee?.organization &&
				employee.organization?.status !== EOrganizationStatus.ACTIVE
			) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (!user.userCredentials.length) {
				throw new BadRequestException("unable_to_log_in");
			}

			const isValidPassword = await verifyPassword(
				payload.password,
				user.userCredentials[0].password,
			);

			if (!isValidPassword) {
				throw new UnauthorizedException("unable_to_log_in");
			}

			if (user.accountConfiguration?.isMFARequired) {
				const baseUrl = getRefererDomain(req);
				return await this.handleMfaVerification(user, manager, baseUrl);
			}

			const session = await this.authRepository.createSession(
				user.email,
				user.id,
				User.toTokenPayload(user),
				this.getClientIp() || "Unknown device",
				manager,
			);
			const config = await this.systemConfigRepository.getConfig();
			const { token, refreshToken } = this.generateToken(
				{ id: session.id },
				config?.sessionTimeout,
			);
			return { token, refreshToken };
		});
	}

	private async handleMfaVerification(
		user: User,
		manager: EntityManager,
		baseUrl: string,
	) {
		const otp = await this.sendMfaNotification(user, manager, baseUrl);
		await this.authRepository.saveOtpForMfa(user.id, otp, manager);
		return { mfaRequired: true };
	}

	async loginWithMFA(payload: MFALoginDto) {
		const userVerification = await this.validateLoginDetails(payload);

		if (
			!(await verifyPassword(payload.otp, userVerification.verificationCode))
		) {
			await this.authRepository.incrementAttemptCount(userVerification.id);
			throw new BadRequestException("unable_to_log_in");
		}

		return await this.dataSource.manager.transaction(async (manager) => {
			await this.authRepository.useVerification(userVerification.id, manager);
			return await this.generateSessionWithMfa(payload, manager);
		});
	}

	private async validateLoginDetails(payload: MFALoginDto) {
		const userVerification =
			await this.authRepository.findLatestVerificationByEmail(
				payload.email.toLowerCase(),
			);

		if (!userVerification) {
			throw new BadRequestException("unable_to_log_in");
		}

		if (userVerification.isUsed) {
			throw new BadRequestException("unable_to_log_in");
		}

		if (userVerification.expiresAt < new Date()) {
			throw new BadRequestException("unable_to_log_in");
		}

		if (userVerification.attemptCount >= 5) {
			throw new BadRequestException("unable_to_log_in");
		}
		return userVerification;
	}

	async refreshToken(
		req: Request & { user: TRefreshTokenBody },
		user: { id: string },
	) {
		if (!req?.user && !req?.user?.phoneNumber && !req?.user?.username) {
			throw new UnauthorizedException("invalid_refresh_token");
		}

		// const user = await this.authRepository.findUserForLogin(
		// 	req.user.phoneNumber ?? req.user.username,
		// );

		const session = await this.authRepository.findSession(user.id);

		if (!session) {
			throw new BadRequestException("session_not_found");
		}

		if (session.status !== ESessionStatus.ACTIVE) {
			throw new UnauthorizedException("invalid_refresh_token");
		}

		if (!session.expiryTime || session.expiryTime <= new Date()) {
			await this.authRepository.expireSession(session.id);
			throw new UnauthorizedException("session_expired");
		}

		const refreshedCount = await this.authRepository.refreshSession(session.id);
		if (refreshedCount === 0) {
			throw new UnauthorizedException("invalid_refresh_token");
		}

		const config = await this.systemConfigRepository.getConfig();
		const { token, refreshToken } = this.generateToken(
			{ id: session.id },
			config?.sessionTimeout,
		);

		return { token, refreshToken };
	}

	async resetPassword(payload: InitialResetPasswordDto) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const [userCredentials, userVerification] =
				await this.authRepository.findCredentialForPrimaryReset(payload.email);

			if (!userCredentials) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (userVerification.attemptCount >= 5) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (userVerification.expiresAt < new Date()) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (userVerification.isUsed) {
				throw new BadRequestException("unable_to_log_in");
			}
			// TODO: Uncomment this when the email/sms integraition is ready

			if (
				!(await verifyPassword(
					payload.verificationCode,
					userVerification.verificationCode,
				))
			) {
				throw new BadRequestException("unable_to_log_in");
			}

			if (userVerification.isUsed) {
				throw new BadRequestException("unable_to_log_in");
			}

			// if (userVerification.expiresAt < new Date()) {
			// 	throw new BadRequestException("verification_code_expired");
			// }

			await this.authRepository.changePassword(
				qr.manager,
				userCredentials.userId,
				payload.newPassword,
			);

			await this.authRepository.updateSetPasswordFlag(
				qr.manager,
				userCredentials.userId,
				userVerification.id,
			);
		});
	}

	async updateProfile(itemData: UpdateProfileDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return await this.authRepository.updateProfile(
				user.id,
				itemData,
				qr.manager,
			);
		});
	}

	async changePassword(payload: ChangePasswordDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const userCredentials =
				await this.authRepository.findCredentialForChangePassword(
					user.id,
					qr.manager,
				);

			if (!userCredentials) {
				throw new BadRequestException("user_credentials_not_found");
			}

			const isValidPassword = await verifyPassword(
				payload.oldPassword,
				userCredentials.password,
			);

			if (!isValidPassword) {
				throw new UnauthorizedException("unable_to_change_password");
			}

			if (payload.newPassword === payload.oldPassword) {
				throw new BadRequestException("new_password_same_as_old");
			}

			if (payload.newPassword !== payload.confirmPassword) {
				throw new BadRequestException("new_passwords_do_not_match");
			}

			await this.authRepository.changePassword(
				qr.manager,
				user.id,
				payload.newPassword,
			);
		});
	}

	async logout(user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			await this.authRepository.deleteSession(user.sessionId, qr.manager);
		});
	}

	async removeSession(userId: string, manager: EntityManager) {
		await this.authRepository.deleteAllSessions(userId, manager);
	}

	async setPassword(payload: InitialResetPasswordDto) {
		payload.email = payload.email.toLowerCase();
		const userVerification = await this.verifyUserResetPassword(payload);

		if (
			!(await verifyPassword(
				payload.verificationCode,
				userVerification.verificationCode,
			))
		) {
			await this.authRepository.incrementAttemptCount(userVerification.id);
			throw new BadRequestException("unable_to_set_password");
		}

		if (userVerification.isUsed) {
			throw new BadRequestException("unable_to_set_password");
		}

		// if (userVerification.expiresAt < new Date()) {
		// 	throw new BadRequestException("verification_code_expired");
		// }

		return await this.transactionService.executeInTransaction(async (qr) => {
			await this.authRepository.changePassword(
				qr.manager,
				userVerification.userId,
				payload.newPassword,
			);

			await this.authRepository.updateSetPasswordFlag(
				qr.manager,
				userVerification.userId,
				userVerification.id,
			);
		});
	}

	private async verifyUserResetPassword(payload: InitialResetPasswordDto) {
		const userVerification =
			await this.authRepository.findVerificationForPrimaryReset(
				payload.email,
				payload.userId,
			);

		if (!userVerification) {
			throw new BadRequestException("unable_to_set_password");
		}

		if (userVerification.attemptCount >= 5) {
			throw new BadRequestException("unable_to_set_password");
		}

		if (userVerification.expiresAt < new Date()) {
			throw new BadRequestException("unable_to_set_password");
		}

		if (userVerification.isUsed) {
			throw new BadRequestException("unable_to_set_password");
		}
		return userVerification;
	}

	async verifyPhoneNumber(payload: VerifyPhoneNumberDto) {
		await this.transactionService.executeInTransaction(async (qr) => {
			await this.authRepository.verifyPhoneNumber(qr.manager, payload);
		});
	}

	async generateVerificationCode(
		payload: RegenerateInvitationCodeDto,
		req: Request,
	) {
		await this.dataSource.manager.transaction(async (manager) => {
			const user = await this.authRepository.findUserForVerification(
				payload.phoneNumber,
				payload.email,
			);

			if (!user) {
				throw new BadRequestException("user_for_verification_not_found");
			}

			// if (userVerification.isUsed) {
			// 	throw new BadRequestException("verification_code_used");
			// }

			const newVerification =
				await this.authRepository.regenerateVerificationCode(manager, {
					userId: user.id,
					otpType: payload.type,
				});

			const baseUrl = getRefererDomain(req);
			await this.sendOTPNotification(
				{
					email: user.email,
					verificationCode: newVerification.code,
					userId: user.id,
					phoneNumber: user.phoneNumber,
				},
				payload.type,
				manager,
				baseUrl,
				{ id: user.id } as TCurrentUser,
			);
		});
	}

	private async generateSessionWithMfa(
		payload: MFALoginDto,
		manager: EntityManager,
	) {
		const user = await this.authRepository.findUserForLogin(
			payload.email,
			manager,
		);
		const session = await this.authRepository.createSession(
			user.email,
			user.id,
			User.toTokenPayload(user),
			this.getClientIp() || "Unknown device",
			manager,
		);
		const config = await this.systemConfigRepository.getConfig();
		const { token, refreshToken } = this.generateToken(
			{ id: session.id },
			config?.sessionTimeout,
		);
		return { token, refreshToken };
	}

	private getClientIp(): string {
		let forwarded = this.request.headers["x-forwarded-for"];
		if (Array.isArray(forwarded)) {
			forwarded = forwarded[0];
		}

		let realIp = this.request.headers["x-real-ip"];
		if (Array.isArray(realIp)) {
			realIp = realIp[0];
		}

		return (
			(forwarded as string | undefined)?.split(",")[0].trim() ||
			(realIp as string | undefined) ||
			this.request.ip
		);
	}

	private async sendMfaNotification(
		user: User,
		manager: EntityManager,
		baseUrl: string,
	) {
		const otp = generateRandomNumber(6);

		const msg = generateOTPMessage({
			email: user.email,
			otp: otp,
			userId: user.id,
			type: EOtpType.MFA_LOGIN,
			baseUrl,
		});

		await this.notificationService.sendNotification(
			[
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.SMS,
					recipientPhoneNumber: user.phoneNumber,
					subject: { am: msg },
					content: { am: msg },
					recipientId: user.id,
					recipientName:
						user.name.am || user.name.en || user.username || "Self Initiated",
				},
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
					recipientPhoneNumber: user.phoneNumber,
					subject: { am: msg },
					content: { am: msg },
					recipientId: user.id,
					recipientName:
						user.name.am || user.name.en || user.username || "Self Initiated",
				},
			],
			manager,
		);

		return otp;
	}

	async sendOTPNotification(
		payload: {
			email: string;
			verificationCode?: string;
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
		await this.notificationService.sendNotification(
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
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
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
		);

		return otpLink;
	}

	private generateToken(
		payload: { id: string },
		sessionTimeoutMinutes?: number,
	) {
		const expiresIn = sessionTimeoutMinutes
			? sessionTimeoutMinutes * 60
			: undefined;
		const token = generateToken(payload, { expiresIn });
		const refreshToken = generateRefreshToken(payload);
		return { token, refreshToken };
	}

	async forgetPassword(email: string, req: Request) {
		await this.dataSource.manager.transaction(async (manager) => {
			const user = await this.authRepository.findUserForLogin(email);

			if (!user) {
				throw new BadRequestException("user_not_found");
			}

			// if (
			// 	user.employee?.find((e) => e.isCurrent)?.organization?.status !==
			// 	EOrganizationStatus.ACTIVE
			// ) {
			// 	throw new BadRequestException("organization_not_active");
			// }

			const verification = await this.authRepository.regenerateVerificationCode(
				manager,
				{ userId: user.id, otpType: EOtpType.RESET_PASSWORD },
			);

			const baseUrl = getRefererDomain(req);
			await this.sendOTPNotification(
				{
					email: user.email,
					verificationCode: verification.code,
					userId: user.id,
					phoneNumber: user.phoneNumber,
				},
				EOtpType.RESET_PASSWORD,
				manager,
				baseUrl,
				{ id: user.id } as TCurrentUser,
			);
		});
	}

	async getMe(user: TCurrentUser) {
		return await this.authRepository.getUserInfoFromSession(user.sessionId);
	}
}
