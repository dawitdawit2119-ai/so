import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import {
	IsEmail,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
} from "class-validator";

export class ChatwootAccountDto {
	@IsNumber()
	@Expose({ name: "id" })
	chatwootId: number;

	@IsString()
	name: string;
}

export class CreateChatwootAccountDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	@IsOptional()
	name: string;
}

export class UpdateChatwootAccountDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Name" })
	@IsString()
	@IsOptional()
	name: string;
}
