import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import {
	IsNumber,
	IsString,
	IsOptional,
	IsEmail,
	IsNotEmpty,
	IsPhoneNumber,
	IsInt,
} from "class-validator";

export class UserDto {
	@IsNumber()
	@Expose({ name: "id" })
	chatwootId: number;

	@IsString()
	name: string;

	@IsString()
	email: string;

	@IsOptional()
	@IsString()
	type?: string;
}

export class CreateChatwootUserDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	@IsOptional()
	name: string;

	@ApiProperty({ description: "Email" })
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ description: "Phone" })
	@IsString()
	@IsOptional()
	type: string;
}

export class UpdateChatwootUserDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	@IsOptional()
	name: string;

	@ApiProperty({ format: "email", description: "Email" })
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ description: "Phone" })
	@IsString()
	@IsOptional()
	type: string;
}
