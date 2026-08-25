import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import {
	IsNumber,
	IsOptional,
	IsString,
	IsBoolean,
	IsEmail,
	IsInt,
	IsNotEmpty,
	IsUUID,
} from "class-validator";

export class ChatwootContactInboxDto {
	@IsNumber()
	@Expose({ name: "id" })
	chatwootId: number;

	@IsNumber()
	@Expose({ name: "contact_id" })
	contactId: number;

	@IsNumber()
	@Expose({ name: "inbox_id" })
	inboxId: number;

	@IsOptional()
	@IsString()
	@Expose({ name: "source_id" })
	sourceId?: string;

	@IsOptional()
	@IsString()
	@Expose({ name: "created_at" })
	chatwootCreatedAt?: string;

	@IsOptional()
	@IsString()
	@Expose({ name: "updated_at" })
	chatwootUpdatedAt?: string;

	@IsOptional()
	@IsBoolean()
	@Expose({ name: "hmac_verified" })
	hmacVerified?: boolean;
}

export class CreateChatwootContactInboxDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ format: "uuid", description: "Contact ID" })
	@IsUUID()
	contactId: string;

	@ApiProperty({ format: "uuid", description: "Inbox ID" })
	@IsUUID()
	inboxId: string;

	@ApiProperty({ description: "Source ID" })
	@IsUUID()
	@IsOptional()
	sourceId?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	chatwootCreatedAt?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	chatwootUpdatedAt?: string;

	@ApiProperty({ description: "HMAC Verified" })
	@IsBoolean()
	@IsOptional()
	hmacVerified?: boolean;
}

export class UpdateChatwootContactInboxDto {
	@ApiProperty({ description: "Chatwoot ID" })
	@IsInt()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ format: "uuid", description: "Contact ID" })
	@IsUUID()
	contactId: string;

	@ApiProperty({ format: "uuid", description: "Inbox ID" })
	@IsUUID()
	inboxId: string;

	@ApiProperty({ description: "Source ID" })
	@IsUUID()
	@IsOptional()
	sourceId?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	chatwootCreatedAt?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	chatwootUpdatedAt?: string;

	@ApiProperty({ description: "HMAC Verified" })
	@IsBoolean()
	@IsOptional()
	hmacVerified?: boolean;
}
