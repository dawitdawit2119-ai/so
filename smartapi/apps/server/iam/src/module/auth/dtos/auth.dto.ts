import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto"; // Ensure this path is correct and the file exists
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { EUserType } from "@/so/utils/enums/user.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsEnum,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	ValidateIf,
} from "class-validator";
import { standardizePhoneNumber } from "src/util/phone-number";
import { IsPasswordLengthValid } from "../decorators/password-length.decorator";

export class SignupDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	email: string;

	@ApiProperty({ description: "User's username" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	username: string;

	@ApiProperty({ description: "User's phone number" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	// @ApiProperty({ description: "User's password" })
	// @IsString()
	// @IsNotEmpty()
	// password: string;

	@ApiProperty({ description: "User Type" })
	@IsEnum(EUserType)
	@IsNotEmpty()
	userType: EUserType;

	@ApiProperty({ description: "User's name", type: LocaleValidationDto })
	@IsNotEmpty()
	@Type(() => LocaleValidationDto)
	@IsObject()
	name: LocaleValidationDto;

	metadata?: Record<string, any>;
	licenseNo?: string;
	tinNumber?: string;
}

export class LoginDto {
	@ApiProperty({ description: "User's email address" })
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	@IsNotEmpty()
	email: string;

	@ApiProperty({ description: "User's password" })
	@IsString()
	password: string;
}

export class MFALoginDto {
	@ApiProperty({ description: "User's OTP" })
	@IsString()
	otp: string;

	@ApiProperty({ description: "Users email" })
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	@IsString()
	email: string;
}

export class VerifyPhoneNumberDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	email: string;

	@ApiProperty({ description: "User's phone number" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	@ApiProperty({ description: "Verification Code" })
	@IsString()
	verificationCode: string;
}

export class InitialResetPasswordDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	userId: string;

	@ApiProperty({ description: "User's email address" })
	@IsString()
	email: string;

	@ApiProperty({ description: "Verification Code" })
	@IsString()
	verificationCode: string;

	@ApiProperty({ description: "New password" })
	@IsString()
	@IsNotEmpty()
	@IsPasswordLengthValid()
	newPassword: string;

	@ApiProperty({ description: "Confirm new password" })
	@IsString()
	@ValidateIf((o) => o.newPassword)
	@IsNotEmpty()
	confirmPassword: string;
}

export class InitialFaydaResetPasswordDto {
	@ApiProperty({ description: "User's id" })
	@IsString()
	userId: string;

	@ApiProperty({ description: "New password" })
	@IsString()
	@IsNotEmpty()
	@IsPasswordLengthValid()
	newPassword: string;

	@ApiProperty({ description: "Confirm new password" })
	@IsString()
	@ValidateIf((o) => o.newPassword)
	@IsNotEmpty()
	confirmPassword: string;
}

export class InitialETradeResetPasswordDto {
	@ApiProperty({ description: "License No." })
	@IsString()
	@IsNotEmpty()
	licenseNo: string;

	@ApiProperty({ description: "Verification Code" })
	@IsString()
	verificationCode: string;

	@ApiProperty({ description: "New password" })
	@IsString()
	@IsPasswordLengthValid()
	newPassword: string;

	@ApiProperty({ description: "Confirm new password" })
	@IsString()
	@ValidateIf((o) => o.newPassword)
	@IsNotEmpty()
	confirmPassword: string;
}

export class ChangePasswordDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	oldPassword: string;

	@ApiProperty({ description: "New password" })
	@IsString()
	@IsNotEmpty()
	@IsPasswordLengthValid()
	newPassword: string;

	@ApiProperty({ description: "Confirm new password" })
	@IsString()
	@ValidateIf((o) => o.newPassword)
	@IsNotEmpty()
	confirmPassword: string;
}

export class UpdateProfileDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	@IsNotEmpty()
	email: string;

	@ApiProperty({ description: "User's username" })
	@IsString()
	@IsNotEmpty()
	username: string;

	@ApiProperty({ description: "User's phone number" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	@ApiProperty({ description: "User's name", type: LocaleValidationDto })
	@IsNotEmpty()
	@Type(() => LocaleValidationDto)
	@IsObject()
	name: LocaleValidationDto;
}

export class RegenerateInvitationCodeDto {
	@ApiProperty({ description: "User's email address" })
	@IsOptional()
	@IsString()
	email: string;

	@ApiProperty({ description: "User's phone number" })
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	@ApiProperty({ description: "OTP type" })
	@IsEnum(EOtpType)
	@IsNotEmpty()
	type: EOtpType;
}

export class ForgotPasswordDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	@IsNotEmpty()
	email: string;
}

export class RefreshTokenDto {
	@ApiProperty({ description: "User's email address" })
	@IsString()
	@IsNotEmpty()
	refreshToken: string;
}

export class FaydaDto {
	@ApiProperty({ description: "Code of Fayda" })
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		description: "State returned by Fayda with the authorization code",
	})
	@IsString()
	@IsNotEmpty()
	state: string;
}

export class ETradeSignupDto {
	@ApiProperty({ description: "ETrade License Number" })
	@IsString()
	@IsNotEmpty()
	licenseNumber: string;

	@ApiProperty({ description: "ETrade TIN Number" })
	@IsString()
	@IsNotEmpty()
	tin: string;
}

export class ETradeDto {
	@ApiProperty({ description: "ETrade License Number", required: false })
	@IsString()
	@IsOptional()
	licenseNumber?: string;

	@ApiProperty({ description: "ETrade TIN Number", required: false })
	@IsString()
	@IsOptional()
	tin?: string;
}

export class VerifyETradeOtpDto {
	@ApiProperty({ description: "ETrade License Number" })
	@IsString()
	@IsNotEmpty()
	licenseNo: string;

	@ApiProperty({ description: "OTP sent to the registered phone number" })
	@IsString()
	@IsNotEmpty()
	otp: string;
}
