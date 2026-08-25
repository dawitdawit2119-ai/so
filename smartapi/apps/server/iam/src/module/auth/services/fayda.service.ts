import { createHash, randomBytes } from "node:crypto";
import {
	EUserStatus,
	EUserType,
	EUserVerifiedBy,
} from "@/so/utils/enums/user.enum";
import { HttpService } from "@nestjs/axios";
import {
	BadRequestException,
	Inject,
	Injectable,
	InternalServerErrorException,
} from "@nestjs/common";
import { SignJWT, importJWK, decodeJwt } from "jose";
import { FaydaUserDto } from "src/module/user/dtos/user.dto";
import { standardizePhoneNumber } from "src/util/phone-number";
import { InitialFaydaResetPasswordDto, SignupDto } from "../dtos/auth.dto";
import { AuthRepository } from "../repositories/auth.repository";
import { DataSource, ILike } from "typeorm";
import { User } from "@/so/entities/iam/user/user.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { REQUEST } from "@nestjs/core";
import { generateRefreshToken, generateToken } from "@/so/utils/token";
import { Request } from "express";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FaydaAuthorizationTransaction } from "@/so/entities/iam/user/fayda-authorization-transaction.entity";

const FAYDA_TRANSACTION_TTL_SECONDS = 300;

@Injectable()
export class FaydaService {
	constructor(
		private readonly httpService: HttpService,
		private readonly authRepository: AuthRepository,
		private readonly notificationService: NotificationService,
		private readonly transactionService: TransactionService,
		private readonly dataSource: DataSource,
		@Inject(REQUEST) private readonly request: Request,
	) {}

	async getFaydaAuthUrl(): Promise<{ url: string }> {
		const { CLIENT_ID, REDIRECT_URI, AUTHORIZATION_ENDPOINT } = process.env;
		this.requireConfiguration({
			CLIENT_ID,
			REDIRECT_URI,
			AUTHORIZATION_ENDPOINT,
		});

		const state = randomBytes(32).toString("base64url");
		const codeVerifier = randomBytes(64).toString("base64url");

		const codeChallenge = createHash("sha256")
			.update(codeVerifier)
			.digest("base64url");
		const expiresAt = new Date(
			Date.now() + this.getTransactionTtlSeconds() * 1000,
		);

		const transactionRepository = this.dataSource.getRepository(
			FaydaAuthorizationTransaction,
		);
		await transactionRepository
			.createQueryBuilder()
			.delete()
			.where("expires_at <= NOW()")
			.execute();
		await transactionRepository.save({
			stateHash: this.hashState(state),
			codeVerifier,
			expiresAt,
		});

		const params = new URLSearchParams({
			client_id: CLIENT_ID,
			redirect_uri: REDIRECT_URI,
			response_type: "code",
			scope: process.env.FAYDA_SCOPE ?? "openid profile",
			state,
			code_challenge: codeChallenge,
			code_challenge_method: "S256",
		});

		return { url: `${AUTHORIZATION_ENDPOINT}?${params.toString()}` };
	}

	async generateSignedJwt(): Promise<string> {
		const {
			CLIENT_ID,
			TOKEN_ENDPOINT,
			PRIVATE_KEY,
			EXPIRATION_TIME,
			ALGORITHM,
		} = process.env;
		this.requireConfiguration({
			CLIENT_ID,
			TOKEN_ENDPOINT,
			PRIVATE_KEY,
			EXPIRATION_TIME,
			ALGORITHM,
		});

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

	async exchangeCodeForToken(code: string, state: string): Promise<string> {
		this.requireConfiguration({
			REDIRECT_URI: process.env.REDIRECT_URI,
			CLIENT_ASSERTION_TYPE: process.env.CLIENT_ASSERTION_TYPE,
		});
		const codeVerifier = await this.consumeAuthorizationTransaction(state);
		const jwt = await this.generateSignedJwt();

		const params = new URLSearchParams({
			grant_type: "authorization_code",
			code,
			redirect_uri: process.env.REDIRECT_URI,
			client_id: process.env.CLIENT_ID,
			client_assertion_type: process.env.CLIENT_ASSERTION_TYPE,
			client_assertion: jwt,
			code_verifier: codeVerifier,
		});

		const result = await this.httpService
			.post(process.env.TOKEN_ENDPOINT, params.toString(), {
				headers: { "Content-Type": "application/x-www-form-urlencoded" },
			})
			.toPromise();

		return result.data.access_token;
	}

	private hashState(state: string): string {
		return createHash("sha256").update(state).digest("hex");
	}

	private getTransactionTtlSeconds(): number {
		const rawTtl = process.env.FAYDA_AUTH_TRANSACTION_TTL_SECONDS;
		const configuredTtl = rawTtl && /^\d+$/.test(rawTtl) ? Number(rawTtl) : NaN;
		return Number.isSafeInteger(configuredTtl) &&
			configuredTtl >= 60 &&
			configuredTtl <= 900
			? configuredTtl
			: FAYDA_TRANSACTION_TTL_SECONDS;
	}

	private requireConfiguration(
		values: Record<string, string | undefined>,
	): void {
		if (Object.values(values).some((value) => !value)) {
			throw new InternalServerErrorException("fayda_configuration_error");
		}
	}

	private async consumeAuthorizationTransaction(
		state: string,
	): Promise<string> {
		const stateHash = this.hashState(state);

		return this.dataSource.transaction(async (manager) => {
			const transaction = await manager.findOne(FaydaAuthorizationTransaction, {
				where: { stateHash },
				lock: { mode: "pessimistic_write" },
			});

			if (!transaction || transaction.expiresAt <= new Date()) {
				if (transaction) await manager.remove(transaction);
				throw new BadRequestException(
					"invalid_fayda_authorization_transaction",
				);
			}

			await manager.remove(transaction);
			return transaction.codeVerifier;
		});
	}

	async getFaydaUserInfo(accessToken: string): Promise<FaydaUserDto> {
		const result = await this.httpService
			.get(process.env.USERINFO_ENDPOINT, {
				headers: { Authorization: `Bearer ${accessToken}` },
			})
			.toPromise();

		return decodeJwt(result.data);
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

	async registerWithFayda(code: string, state: string) {
		const accessToken = await this.exchangeCodeForToken(code, state);
		const faydaUser = await this.getFaydaUserInfo(accessToken);
		const payload = this.mapFaydaToSignupDto(faydaUser);
		return await this.dataSource.manager.transaction(async (manager) => {
			const whereConditions = [];
			if (payload.email) whereConditions.push({ email: ILike(payload.email) });
			if (payload.username)
				whereConditions.push({ username: ILike(payload.username) });
			if (payload.phoneNumber)
				whereConditions.push({ phoneNumber: ILike(payload.phoneNumber) });

			const existingUser = whereConditions.length
				? await manager.findOne(User, { where: whereConditions })
				: null;

			let user: User | undefined;
			if (existingUser) {
				user = existingUser;
				if (payload.name?.am || payload.name?.en) {
					user.name = {
						am: payload.name.am || user.name?.am || "",
						en: payload.name.en || user.name?.en || "",
					};
				}
				if (payload.email) {
					user.email = payload.email;
				}
				if (payload.metadata) {
					user.metadata = { ...(user.metadata || {}), ...payload.metadata };
				}
				user.verifiedBy = EUserVerifiedBy.FAYDA;
				await manager.save(user);
			} else {
				user = await this.authRepository.createFaydaNewAccount(
					payload,
					manager,
				);
			}
			const session = await this.authRepository.createSession(
				payload.email || "",
				user.id,
				User.toTokenPayload(user),
				this.getClientIp() || "Unknown device",
				manager,
			);

			const token = generateToken({ id: session.id });
			const refreshToken = generateRefreshToken({ id: session.id });

			return { userId: user.id, token, refreshToken };
		});
	}

	mapFaydaToSignupDto(fayda: FaydaUserDto): SignupDto {
		const dto = new SignupDto();

		dto.email = fayda.email?.trim().toLowerCase();
		dto.phoneNumber = fayda.phone_number
			? standardizePhoneNumber(fayda.phone_number)
			: "";
		dto.userType = EUserType.INDIVIDUAL;

		dto.name = {
			am: fayda["name#am"] || "",
			en: fayda["name#en"] || "",
		};
		dto.metadata = {
			sub: fayda.sub,
			address: { am: fayda["address#am"], en: fayda["address#en"] },
			email: fayda.email,
			gender: {
				am: fayda["gender#am"],
				en: fayda["gender#en"],
			},
			name: {
				am: fayda["name#am"],
				en: fayda["name#en"],
			},
			phoneNumber: fayda.phone_number,
		};

		return dto;
	}

	async signupWithFayda(code: string, state: string) {
		const accessToken = await this.exchangeCodeForToken(code, state);
		const faydaUser = await this.getFaydaUserInfo(accessToken);
		const payload = this.mapFaydaToSignupDto(faydaUser);

		return await this.dataSource.manager.transaction(async (manager) => {
			const identifier =
				(payload.email && payload.email.trim().length > 0
					? payload.email.trim().toLowerCase()
					: null) || payload.phoneNumber;
			let user = await this.authRepository.findUserForProviderLogin(
				identifier,
				manager,
			);

			if (!user) {
				await this.authRepository.createFaydaNewAccount(payload, manager);
				user = await this.authRepository.findUserForProviderLogin(
					identifier,
					manager,
				);
			} else {
				if (payload.name?.am || payload.name?.en) {
					user.name = {
						am: payload.name.am || user.name?.am || "",
						en: payload.name.en || user.name?.en || "",
					};
				}
				if (payload.email && user.email !== payload.email) {
					user.email = payload.email;
				}
				if (payload.metadata) {
					user.metadata = { ...(user.metadata || {}), ...payload.metadata };
				}
				user.verifiedBy = EUserVerifiedBy.FAYDA;
				await manager.save(User, user);

				if (user.id && (payload.name?.am || payload.name?.en)) {
					await manager.getRepository(Employee).update(
						{ userId: user.id },
						{
							name: {
								am: payload.name.am || "",
								en: payload.name.en || "",
							},
						},
					);
				}
			}

			const session = await this.authRepository.createSession(
				user.email ?? "",
				user.id,
				User.toTokenPayload(user),
				this.getClientIp() || "Unknown device",
				manager,
			);

			return {
				token: generateToken({ id: session.id }),
				refreshToken: generateRefreshToken({ id: session.id }),
			};
		});
	}

	async signinWithFayda(code: string, state: string) {
		const accessToken = await this.exchangeCodeForToken(code, state);
		const faydaUser = await this.getFaydaUserInfo(accessToken);
		const rawPhone = faydaUser.phone_number?.trim();
		const email = faydaUser.email?.trim().toLowerCase();
		const identifier =
			(email && email.length > 0 ? email : null) ||
			(rawPhone ? standardizePhoneNumber(rawPhone) : null) ||
			faydaUser.sub;

		return await this.dataSource.manager.transaction(async (manager) => {
			const user = await this.authRepository.findUserForProviderLogin(
				identifier,
				manager,
			);
			if (!user) {
				throw new BadRequestException("you_are_not_fayda_user");
			}

			const payload = this.mapFaydaToSignupDto(faydaUser);
			let isUpdated = false;
			if (payload.name?.am || payload.name?.en) {
				user.name = {
					am: payload.name.am || user.name?.am || "",
					en: payload.name.en || user.name?.en || "",
				};
				isUpdated = true;
			}
			if (payload.email && user.email !== payload.email) {
				user.email = payload.email;
				isUpdated = true;
			}
			if (payload.metadata) {
				user.metadata = { ...(user.metadata || {}), ...payload.metadata };
				isUpdated = true;
			}
			if (user.verifiedBy !== EUserVerifiedBy.FAYDA) {
				user.verifiedBy = EUserVerifiedBy.FAYDA;
				isUpdated = true;
			}
			if (isUpdated) {
				await manager.save(User, user);
				if (user.id && (payload.name?.am || payload.name?.en)) {
					await manager.getRepository(Employee).update(
						{ userId: user.id },
						{
							name: {
								am: payload.name.am || "",
								en: payload.name.en || "",
							},
						},
					);
				}
			}

			const session = await this.authRepository.createSession(
				user.email ?? "",
				user.id,
				User.toTokenPayload(user),
				this.getClientIp() || "Unknown device",
				manager,
			);

			return {
				token: generateToken({ id: session.id }),
				refreshToken: generateRefreshToken({ id: session.id }),
			};
		});
	}

	async setFaydaPassword(
		payload: InitialFaydaResetPasswordDto,
		currentUser: TCurrentUser,
	) {
		if (currentUser.id !== payload.userId) {
			throw new BadRequestException("this_is_not_your_user_id");
		}
		return await this.transactionService.executeInTransaction(async (qr) => {
			await this.authRepository.changePassword(
				qr.manager,
				payload.userId,
				payload.newPassword,
			);

			await this.authRepository.updateFaydaSetPasswordFlag(
				qr.manager,
				payload.userId,
			);

			await this.authRepository.approveFaydaUser(
				qr.manager,
				payload.userId,
				EUserStatus.ACCEPTED,
				currentUser,
			);
			const user = await this.dataSource.getRepository(User).findOne({
				where: {
					id: payload.userId,
				},
			});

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
