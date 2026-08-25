import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsNumber, IsString, IsOptional, IsNotEmpty } from "class-validator";

/**
 * Base DTO for reading a Chatwoot Inbox.
 */
export class ChatwootInboxDto {
	@ApiProperty({ description: "Chatwoot Inbox ID" })
	@Expose({ name: "id" })
	@IsNumber()
	chatwootId: number;

	@ApiProperty({ description: "Inbox name" })
	@Expose({ name: "name" })
	@IsString()
	name: string;

	@ApiProperty({ description: "Inbox channel type", required: false })
	@Expose({ name: "channel_type" })
	@IsOptional()
	@IsString()
	channelType?: string;

	@ApiProperty({
		description: "Account ID that owns the inbox",
		required: false,
	})
	@Expose({ name: "account_id" })
	@IsOptional()
	@IsNumber()
	accountId?: number;
}

/**
 * DTO for creating a Chatwoot Inbox.
 */
export class CreateChatwootInboxDto {
	@ApiProperty({ description: "Chatwoot Inbox ID" })
	@IsNumber()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Inbox name" })
	@IsString()
	@IsNotEmpty()
	name: string;

	@ApiProperty({ description: "Inbox channel type", required: false })
	@IsOptional()
	@IsString()
	channelType?: string;

	@ApiProperty({
		description: "Account ID that owns the inbox",
		required: false,
	})
	@IsOptional()
	@IsNumber()
	accountId?: number;
}

/**
 * DTO for updating a Chatwoot Inbox.
 */
export class UpdateChatwootInboxDto {
	@ApiProperty({ description: "Chatwoot Inbox ID" })
	@IsNumber()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Inbox name", required: false })
	@IsOptional()
	@IsString()
	name?: string;

	@ApiProperty({ description: "Inbox channel type", required: false })
	@IsOptional()
	@IsString()
	channelType?: string;

	@ApiProperty({
		description: "Account ID that owns the inbox",
		required: false,
	})
	@IsOptional()
	@IsNumber()
	accountId?: number;
}
