import {
	Body,
	Controller,
	Get,
	Patch,
	Post,
	Req,
	UseGuards,
} from "@nestjs/common";
import { AuthService } from "../services/auth.service";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	ChangePasswordDto,
	ETradeDto,
	ETradeSignupDto,
	FaydaDto,
	ForgotPasswordDto,
	InitialETradeResetPasswordDto,
	InitialFaydaResetPasswordDto,
	InitialResetPasswordDto,
	LoginDto,
	MFALoginDto,
	RefreshTokenDto,
	RegenerateInvitationCodeDto,
	SignupDto,
	UpdateProfileDto,
	VerifyETradeOtpDto,
	VerifyPhoneNumberDto,
} from "../dtos/auth.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { JwtRefreshGuard } from "@/so/modules/auth/services/refresh-jwt.guard";
import { SkipDelegationCheck } from "@/so/modules/auth/decorators/skip-delegation-check.decorator";
import { FaydaService } from "../services/fayda.service";
import { ETradeService } from "../services/eTrade.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller({ path: "auth", version: "1" })
@ApiBearerAuth()
@ApiTags("Auth")
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly faydaService: FaydaService,
		private readonly eEradeService: ETradeService,
	) {}

	@Post("signup")
	@IsPublic()
	@ApiBody({ type: SignupDto })
	// @ActivityAudit({ objectType: "User", eventType: "user.signed_up" })
	async signup(@Body() payload: SignupDto, @Req() req: any) {
		return await this.authService.signup(payload, req);
	}

	@Post("login")
	@IsPublic()
	@ApiBody({ type: LoginDto })
	// @ActivityAudit({ objectType: "Session", eventType: "session.logged_in" })
	async login(@Body() payload: LoginDto, @Req() req: any) {
		return await this.authService.login(payload, req);
	}

	@Post("mfa-verify")
	@IsPublic()
	@ApiBody({ type: MFALoginDto })
	// @ActivityAudit({
	// 	objectType: "Session",
	// 	eventType: "session.logged_in_with_mfa",
	// })
	async loginWithMFA(@Body() payload: MFALoginDto) {
		return await this.authService.loginWithMFA(payload);
	}

	// @Patch("change-password")
	@IsPublic()
	@ApiBody({ type: InitialResetPasswordDto })
	async createPassword(@Body() payload: InitialResetPasswordDto) {
		return await this.authService.resetPassword(payload);
	}

	@Patch("change-password")
	@SkipDelegationCheck()
	@ApiBody({ type: ChangePasswordDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.password_changed",
	// })
	async changePassword(
		@Body() payload: ChangePasswordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.authService.changePassword(payload, user);
	}

	@Patch("update-profile")
	@ApiBody({ type: UpdateProfileDto })
	// @ActivityAudit({ objectType: "User", eventType: "user.profile_updated" })
	async updateProfile(
		@Body() payload: UpdateProfileDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.authService.updateProfile(payload, user);
	}

	@Post("refresh-token")
	@IsPublic()
	@UseGuards(JwtRefreshGuard)
	@ApiBody({ type: RefreshTokenDto })
	// @ActivityAudit({
	// 	objectType: "Session",
	// 	eventType: "session.token_refreshed",
	// })
	async refreshToken(@Req() req: any, @CurrentUser() user: { id: string }) {
		return await this.authService.refreshToken(req, user);
	}

	@Patch("set-password")
	@IsPublic()
	@ApiBody({ type: InitialResetPasswordDto })
	// @ActivityAudit({ objectType: "User", eventType: "user.password_set" })
	async setPassword(@Body() payload: InitialResetPasswordDto) {
		return await this.authService.setPassword(payload);
	}

	@Patch("set-fayda-password")
	@ApiBody({ type: InitialFaydaResetPasswordDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.fayda_password_set",
	// })
	async setFaydaPassword(
		@Body() payload: InitialFaydaResetPasswordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.faydaService.setFaydaPassword(payload, user);
	}

	@Patch("set-etrade-password")
	@IsPublic()
	@ApiBody({ type: InitialETradeResetPasswordDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.etrade_password_set",
	// })
	async setETradePassword(
		@Body() payload: InitialETradeResetPasswordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.eEradeService.setETradePassword(payload, user);
	}

	@Patch("logout")
	@SkipDelegationCheck()
	// @ActivityAudit({ objectType: "Session", eventType: "session.logged_out" })
	async logout(@CurrentUser() user: TCurrentUser) {
		return await this.authService.logout(user);
	}

	@Patch("generate-verification-code")
	@ApiBody({ type: RegenerateInvitationCodeDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.verification_code_regenerated",
	// })
	async regenerateVerificationCode(
		@Body() payload: RegenerateInvitationCodeDto,
		@Req() req: any,
	) {
		return await this.authService.generateVerificationCode(payload, req);
	}

	@Patch("verify-phone-number")
	@IsPublic()
	@ApiBody({ type: VerifyPhoneNumberDto })
	// @ActivityAudit({ objectType: "User", eventType: "user.phone_verified" })
	async verifyPhoneNumber(@Body() payload: VerifyPhoneNumberDto) {
		return await this.authService.verifyPhoneNumber(payload);
	}

	@Get("me")
	@SkipDelegationCheck()
	async getMe(@CurrentUser() user: TCurrentUser) {
		return await this.authService.getMe(user);
	}

	@Post("forgot-password")
	@IsPublic()
	@ApiBody({ type: ForgotPasswordDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.password_reset_requested",
	// })
	async forgotPassword(@Body() payload: ForgotPasswordDto, @Req() req: any) {
		return await this.authService.forgetPassword(payload.email, req);
	}

	@Post("register-with-fayda")
	@IsPublic()
	@ApiBody({ type: FaydaDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.registered_with_fayda",
	// })
	async registerWithFayda(@Body() payload: FaydaDto) {
		return await this.faydaService.registerWithFayda(
			payload.code,
			payload.state,
		);
	}

	@Post("register-with-etrade")
	@IsPublic()
	@ApiBody({ type: ETradeDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.registered_with_etrade",
	// })
	async registerWithETrade(@Body() payload: ETradeDto, @Req() req: any) {
		return await this.eEradeService.registerWithETrade(
			payload.licenseNumber,
			payload.tin,
			req,
		);
	}

	@Get("fayda-auth-url")
	@IsPublic()
	getFaydaAuthUrl() {
		return this.faydaService.getFaydaAuthUrl();
	}

	@Post("signup-with-fayda")
	@IsPublic()
	@ApiBody({ type: FaydaDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.signed_up_with_fayda",
	// })
	async signupWithFayda(@Body() payload: FaydaDto) {
		return await this.faydaService.signupWithFayda(payload.code, payload.state);
	}

	@Post("signin-with-fayda")
	@IsPublic()
	@ApiBody({ type: FaydaDto })
	// @ActivityAudit({
	// 	objectType: "Session",
	// 	eventType: "session.signed_in_with_fayda",
	// })
	async signinWithFayda(@Body() payload: FaydaDto) {
		return await this.faydaService.signinWithFayda(payload.code, payload.state);
	}

	@Post("signup-with-etrade")
	@IsPublic()
	@ApiBody({ type: ETradeSignupDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.signed_up_with_etrade",
	// })
	async signupWithETrade(@Body() payload: ETradeSignupDto, @Req() req: any) {
		return await this.eEradeService.signupWithETrade(
			payload.licenseNumber,
			req,
			payload.tin,
		);
	}

	@Post("signin-with-etrade")
	@IsPublic()
	@ApiBody({ type: ETradeDto })
	// @ActivityAudit({
	// 	objectType: "Session",
	// 	eventType: "session.signed_in_with_etrade",
	// })
	async signinWithETrade(@Body() payload: ETradeDto, @Req() req: any) {
		return await this.eEradeService.signinWithETrade(
			payload.licenseNumber,
			req,
			payload.tin,
		);
	}

	@Post("verify-etrade-otp")
	@IsPublic()
	@ApiBody({ type: VerifyETradeOtpDto })
	// @ActivityAudit({
	// 	objectType: "User",
	// 	eventType: "user.etrade_otp_verified",
	// })
	async verifyETradeOtp(@Body() payload: VerifyETradeOtpDto) {
		return await this.eEradeService.verifyETradeOtp(
			payload.licenseNo,
			payload.otp,
		);
	}
}
