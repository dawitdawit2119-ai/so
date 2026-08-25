import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
} from "class-validator";

export class CreateSystemConfigurationDto {
	@ApiProperty({ example: 8, description: "Minimum allowed password length" })
	@IsInt()
	@IsNotEmpty()
	minimumPasswordLength: number;

	@ApiProperty({ example: 64, description: "Maximum allowed password length" })
	@IsInt()
	@IsNotEmpty()
	maximumPasswordLength: number;

	@ApiProperty({ example: 90, description: "Password expiry in days" })
	@IsInt()
	@IsNotEmpty()
	passwordExpiry: number;

	@ApiProperty({ example: 30, description: "Session timeout in minutes" })
	@IsInt()
	@IsNotEmpty()
	sessionTimeout: number;

	@ApiProperty({
		example: false,
		description: "Enable default password for new users",
	})
	@IsBoolean()
	@IsNotEmpty()
	isDefaultPasswordEnabled: boolean;

	@ApiPropertyOptional({
		example: "Welcome@123",
		description: "Default password assigned to new users",
	})
	@IsString()
	@IsOptional()
	defaultPassword?: string;
}

export class UpdateSystemConfigurationDto {
	@ApiPropertyOptional({
		example: 8,
		description: "Minimum allowed password length",
	})
	@IsInt()
	@IsOptional()
	minimumPasswordLength?: number;

	@ApiPropertyOptional({
		example: 64,
		description: "Maximum allowed password length",
	})
	@IsInt()
	@IsOptional()
	maximumPasswordLength?: number;

	@ApiPropertyOptional({ example: 90, description: "Password expiry in days" })
	@IsInt()
	@IsOptional()
	passwordExpiry?: number;

	@ApiPropertyOptional({
		example: 30,
		description: "Session timeout in minutes",
	})
	@IsInt()
	@IsOptional()
	sessionTimeout?: number;

	@ApiPropertyOptional({
		example: false,
		description: "Enable default password for new users",
	})
	@IsBoolean()
	@IsOptional()
	isDefaultPasswordEnabled?: boolean;

	@ApiPropertyOptional({
		example: "Welcome@123",
		description: "Default password assigned to new users",
	})
	@IsString()
	@IsOptional()
	defaultPassword?: string;
}
