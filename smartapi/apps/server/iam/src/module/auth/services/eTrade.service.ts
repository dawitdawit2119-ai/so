import { Agent } from "node:https";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { HttpService } from "@nestjs/axios";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { SignJWT, importJWK } from "jose";
import { ETradeUserDto } from "src/module/user/dtos/user.dto";
import { standardizePhoneNumber } from "src/util/phone-number";
import { InitialETradeResetPasswordDto, SignupDto } from "../dtos/auth.dto";
import { AuthRepository } from "../repositories/auth.repository";
import { DataSource } from "typeorm";
import { User } from "@/so/entities/iam/user/user.entity";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { REQUEST } from "@nestjs/core";
import { generateRefreshToken, generateToken } from "@/so/utils/token";
import { Request } from "express";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { AuthService } from "./auth.service";
import { lastValueFrom } from "rxjs";
import { getRefererDomain } from "@/so/utils/services/domain";
import { verifyPassword } from "@/so/utils/argon";

@Injectable()
export class ETradeService {
	constructor(
		private readonly httpService: HttpService,
		private readonly authRepository: AuthRepository,
		private readonly notificationService: NotificationService,
		private readonly transactionService: TransactionService,
		private readonly dataSource: DataSource,
		private readonly authService: AuthService,
		@Inject(REQUEST) private readonly request: Request,
	) {}

	async generateSignedJwt(): Promise<string> {
		const {
			CLIENT_ID,
			TOKEN_ENDPOINT,
			PRIVATE_KEY,
			EXPIRATION_TIME,
			ALGORITHM,
		} = process.env;

		const header = { alg: ALGORITHM, typ: "JWT" };

		const payload = {
			iss: CLIENT_ID,
			sub: CLIENT_ID,
			aud: TOKEN_ENDPOINT,
		};

		const jwkJson = Buffer.from(PRIVATE_KEY, "base64").toString();
		const jwk = JSON.parse(jwkJson);
		const privateKey = await importJWK(jwk, ALGORITHM);

		return await new SignJWT(payload)
			.setProtectedHeader(header)
			.setIssuedAt()
			.setExpirationTime(EXPIRATION_TIME)
			.sign(privateKey);
	}

	async getETradeUserInfo(
		licenseNo: string,
		tin: string,
	): Promise<ETradeUserDto> {
		const response$ = this.httpService.get(
			process.env.ETRADE_BUSINESS_BY_LICENSE_NO,
			{
				params: { LicenseNo: licenseNo, Tin: tin },
				headers: {
					"EGP-Referer": process.env.ETRADE_BUSINESS_BY_LICENSE_NO_EGP_REFERER,
				},
				httpsAgent: new Agent({ rejectUnauthorized: false }),
			},
		);
		const { data } = await lastValueFrom(response$);
		return data;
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

	async registerWithETrade(licenseNo: string, tin: string, req: any) {
		const eTradeUser = await this.getETradeUserInfo(licenseNo, tin);
		const payload = this.mapETradeToSignupDto(licenseNo, eTradeUser);
		return await this.dataSource.manager.transaction(async (manager) => {
			await this.authRepository.validateAccountExistenceByPhoneNumber({
				phoneNumber: payload.phoneNumber,
			});

			const user = await this.authRepository.createETradeNewAccount(
				payload,
				manager,
			);

			const session = await this.authRepository.createSessionWithManager(
				payload.email || "",
				User.toTokenPayload(user.user),
				this.getClientIp() || "Unknown device",
				manager,
			);

			const baseUrl = getRefererDomain(req);
			await this.authService.sendOTPNotification(
				{
					email: user.user.email,
					verificationCode: user.verificationCode.code,
					userId: user.verificationCode.userId,
					phoneNumber: user.user.phoneNumber,
				},
				EOtpType.VERIFY_PHONE_NUMBER,
				manager,
				baseUrl,
				{ id: user.user.id } as TCurrentUser,
			);

			const token = generateToken({ id: session.id } as any);
			const refreshToken = generateRefreshToken({ id: session.id } as any);

			return { userId: user.user.id, token, refreshToken };
		});
	}

	mapETradeToSignupDto(
		licenseNo: string,
		eTradeUser: ETradeUserDto,
	): SignupDto {
		const dto = new SignupDto();
		dto.phoneNumber = standardizePhoneNumber(
			eTradeUser.AddressInfo.MobilePhone,
		);
		dto.userType = EUserType.EXTERNAL_ORGANIZATION;

		dto.name = {
			am: eTradeUser.TradeName,
			en: eTradeUser.TradeName,
		};

		dto.licenseNo = licenseNo;
		dto.tinNumber = eTradeUser.OwnerTIN;

		dto.metadata = {
			MainGuid: eTradeUser.MainGuid,
			OwnerTIN: eTradeUser.OwnerTIN,
			DateRegistered: eTradeUser.DateRegistered,
			TradeName: eTradeUser.TradeName,
			LicenceNumber: eTradeUser.LicenceNumber,
			Status: eTradeUser.Status,
			RenewedTo: eTradeUser.RenewedTo,
			RenewedToDateString: eTradeUser.RenewedToDateString,
			RenewalDate: eTradeUser.RenewalDate,
			RenewedFrom: eTradeUser.RenewedFrom,
			AddressInfo: {
				Region: eTradeUser?.AddressInfo?.Region,
				Zone: eTradeUser?.AddressInfo?.Zone,
				Woreda: eTradeUser?.AddressInfo?.Woreda,
				Kebele: eTradeUser?.AddressInfo?.Kebele,
				HouseNo: eTradeUser?.AddressInfo?.HouseNo,
				MobilePhone: eTradeUser?.AddressInfo?.MobilePhone,
				RegularPhone: eTradeUser?.AddressInfo?.RegularPhone,
			},
		};

		return dto;
	}

	async signupWithETrade(licenseNo: string, req: any, tin: string) {
		const eTradeUser = await this.getETradeUserInfo(licenseNo, tin);
		const payload = this.mapETradeToSignupDto(licenseNo, eTradeUser);
		payload.tinNumber = tin;

		return await this.dataSource.manager.transaction(async (manager) => {
			const identifier = licenseNo ?? tin;
			const existing = await this.authRepository.findUserForProviderLogin(
				identifier,
				manager,
			);
			if (existing) {
				throw new BadRequestException("user_already_exists");
			}

			const created = await this.authRepository.createETradeNewAccount(
				payload,
				manager,
			);

			const baseUrl = getRefererDomain(req);
			await this.authService.sendOTPNotification(
				{
					email: created.user.email,
					verificationCode: created.verificationCode.code,
					userId: created.user.id,
					phoneNumber: created.user.phoneNumber,
				},
				EOtpType.VERIFY_PHONE_NUMBER,
				manager,
				baseUrl,
				{ id: created.user.id } as TCurrentUser,
			);

			return { message: "otp_sent" };
		});
	}

	async signinWithETrade(
		licenseNo: string | undefined,
		req: any,
		tin?: string,
	) {
		if (!licenseNo && !tin) {
			throw new BadRequestException("etrade_user_not_found");
		}

		if (licenseNo) {
			await this.getETradeUserInfo(licenseNo, tin);
		}

		const identifier = licenseNo ?? tin;

		return await this.dataSource.manager.transaction(async (manager) => {
			const user = await this.authRepository.findUserForProviderLogin(
				identifier,
				manager,
			);
			if (!user) {
				throw new BadRequestException("etrade_user_not_found");
			}

			const verification = await this.authRepository.regenerateVerificationCode(
				manager,
				{ userId: user.id, otpType: EOtpType.VERIFY_PHONE_NUMBER },
			);

			const baseUrl = getRefererDomain(req);
			await this.authService.sendOTPNotification(
				{
					email: user.email,
					verificationCode: verification.code,
					userId: user.id,
					phoneNumber: user.phoneNumber,
				},
				EOtpType.VERIFY_PHONE_NUMBER,
				manager,
				baseUrl,
				{ id: user.id } as TCurrentUser,
			);

			return { message: "otp_sent" };
		});
	}

	async verifyETradeOtp(licenseNo: string, otp: string) {
		return await this.dataSource.manager.transaction(async (manager) => {
			const rawUser = await manager.getRepository(User).findOne({
				where: { licenseNo },
				relations: { userVerifications: true },
			});
			if (!rawUser) {
				throw new BadRequestException("etrade_user_not_found");
			}

			const candidates = (rawUser.userVerifications ?? []).filter(
				(v) => !v.isUsed && v.expiresAt > new Date(),
			);

			let matched: UserVerification | null = null;
			for (const v of candidates) {
				if (await verifyPassword(otp, v.verificationCode)) {
					matched = v;
					break;
				}
			}

			if (!matched) {
				throw new BadRequestException("verification_code_invalid");
			}

			await this.authRepository.markVerificationAsUsed(matched.id, manager);

			const fullUser = await this.authRepository.findUserForProviderLogin(
				licenseNo,
				manager,
			);

			const session = await this.authRepository.createSession(
				fullUser.email ?? "",
				fullUser.id,
				User.toTokenPayload(fullUser),
				this.getClientIp() || "Unknown device",
				manager,
			);

			return {
				token: generateToken({ id: session.id } as any),
				refreshToken: generateRefreshToken({ id: session.id } as any),
			};
		});
	}

	async setETradePassword(
		payload: InitialETradeResetPasswordDto,
		currentUser: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const user = await this.dataSource.getRepository(User).findOne({
				where: {
					licenseNo: payload.licenseNo,
				},
			});

			if (!user) {
				throw new BadRequestException("etrade_user_not_found");
			}

			await this.authRepository.changePassword(
				qr.manager,
				user.id,
				payload.newPassword,
			);

			await this.authRepository.approveETradeUser(
				qr.manager,
				user.id,
				EUserStatus.ACCEPTED,
				currentUser,
				payload,
			);

			const message = {
				subject: {
					en: "User Approval",
					am: "የተጠቃሚ ማረጋገጫ",
				},
				content: {
					en: "Your account has been accepted.",
					am: "መለያዎ ተቀባይነት አግኝቷል",
				},
			};
			const notifications = [
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
					recipientPhoneNumber: user.phoneNumber,
					subject: message.subject,
					content: message.content,
					recipientId: user.id,
					recipientName: user.name.am || user.name.en,
					metadata: {
						refreshToken: true,
					},
				},
			];
			await this.notificationService.sendNotification(notifications);
		});
	}
}
