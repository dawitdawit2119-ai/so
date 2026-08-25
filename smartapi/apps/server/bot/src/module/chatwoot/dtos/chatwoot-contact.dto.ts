import { Expose, Type } from "class-transformer";
import {
	IsNumber,
	IsString,
	IsOptional,
	ValidateNested,
	IsInt,
	IsNotEmpty,
} from "class-validator";
import { ChatwootAccountDto } from "./chatwoot-account.dto";
import { ApiProperty } from "@nestjs/swagger";

export class ChatwootContactDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@Expose({ name: "id" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@IsString()
	name: string;

	@IsOptional()
	@IsString()
	avatar?: string;

	@IsOptional()
	@IsString()
	type?: string;

	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootAccountDto)
	account?: ChatwootAccountDto;
}

export class CreateChatwootContactDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	name: string;

	@ApiProperty({ description: "Avatar" })
	@IsString()
	@IsOptional()
	avatar: string;

	@ApiProperty({ description: "Type" })
	@IsString()
	@IsOptional()
	type: string;

	@ApiProperty({ description: "Account" })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootAccountDto)
	account?: ChatwootAccountDto;
}

export class UpdateChatwootContactDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	name: string;

	@ApiProperty({ description: "Avatar" })
	@IsString()
	@IsOptional()
	avatar: string;

	@ApiProperty({ description: "Type" })
	@IsString()
	@IsOptional()
	type: string;
}
