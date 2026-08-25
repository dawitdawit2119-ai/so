import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
	IsNumber,
	IsString,
	IsOptional,
	IsDate,
	IsBoolean,
	IsObject,
	ValidateNested,
	IsNotEmpty,
} from "class-validator";
import { ChatwootAccountDto } from "./chatwoot-account.dto";
import { ChatwootContactDto } from "./chatwoot-contact.dto";
import { ChatwootConversationDto } from "./chatwoot-conversation.dto";
import { ChatwootInboxDto } from "./chatwoot-inbox.dto";
import { UserDto } from "./chatwoot-user.dto";

/**
 * Read DTO for Chatwoot Message
 */
export class ChatwootMessageDto {
	@ApiProperty({ description: "Chatwoot message ID" })
	@Expose({ name: "id" })
	@IsNumber()
	chatwootId: number;

	@ApiProperty({ description: "Message content" })
	@IsString()
	content: string;

	@ApiProperty({ description: "Message type", required: false })
	@IsOptional()
	@IsString()
	@Expose({ name: "message_type" })
	messageType?: string;

	@ApiProperty({ description: "Created at (ISO date)" })
	@IsDate()
	@Type(() => Date)
	@Expose({ name: "created_at" })
	createdAt: Date;

	@ApiProperty({
		description: "Whether the message is private",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	@Expose({ name: "is_private" })
	isPrivate?: boolean;

	@ApiProperty({ description: "Source ID", required: false })
	@IsOptional()
	@IsString()
	@Expose({ name: "source_id" })
	sourceId?: string;

	@ApiProperty({
		description: "Content type (e.g., text/plain, image/png)",
		required: false,
	})
	@IsOptional()
	@IsString()
	@Expose({ name: "content_type" })
	contentType?: string;

	@ApiProperty({
		description: "Additional content attributes",
		required: false,
	})
	@IsOptional()
	@IsObject()
	@Expose({ name: "content_attributes" })
	contentAttributes?: Record<string, any>;

	@ApiProperty({ description: "Sender (User or Contact)", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootContactDto)
	sender?: UserDto | ChatwootContactDto;

	@ApiProperty({ description: "Associated account", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootAccountDto)
	account?: ChatwootAccountDto;

	@ApiProperty({ description: "Associated conversation", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootConversationDto)
	conversation?: ChatwootConversationDto;

	@ApiProperty({ description: "Associated inbox", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootInboxDto)
	inbox?: ChatwootInboxDto;
}

/**
 * DTO for creating a Chatwoot message
 */
export class CreateChatwootMessageDto {
	@ApiProperty({ description: "Chatwoot message ID" })
	@IsNumber()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Message content" })
	@IsString()
	@IsNotEmpty()
	content: string;

	@ApiProperty({ description: "Message type", required: false })
	@IsOptional()
	@IsString()
	messageType?: string;

	@ApiProperty({ description: "Created at (ISO date)" })
	@IsDate()
	@Type(() => Date)
	createdAt: Date;

	@ApiProperty({
		description: "Whether the message is private",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	isPrivate?: boolean;

	@ApiProperty({ description: "Source ID", required: false })
	@IsOptional()
	@IsString()
	sourceId?: string;

	@ApiProperty({
		description: "Content type (e.g., text/plain, image/png)",
		required: false,
	})
	@IsOptional()
	@IsString()
	contentType?: string;

	@ApiProperty({
		description: "Additional content attributes",
		required: false,
	})
	@IsOptional()
	@IsObject()
	contentAttributes?: Record<string, any>;

	@ApiProperty({ description: "Sender (User or Contact)", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootContactDto)
	sender?: UserDto | ChatwootContactDto;

	@ApiProperty({ description: "Associated account", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootAccountDto)
	account?: ChatwootAccountDto;

	@ApiProperty({ description: "Associated conversation", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootConversationDto)
	conversation?: ChatwootConversationDto;

	@ApiProperty({ description: "Associated inbox", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootInboxDto)
	inbox?: ChatwootInboxDto;
}

/**
 * DTO for updating a Chatwoot message
 */
export class UpdateChatwootMessageDto {
	@ApiProperty({ description: "Chatwoot message ID" })
	@IsNumber()
	@IsNotEmpty()
	chatwootId: number;

	@ApiProperty({ description: "Message content", required: false })
	@IsOptional()
	@IsString()
	content?: string;

	@ApiProperty({ description: "Message type", required: false })
	@IsOptional()
	@IsString()
	messageType?: string;

	@ApiProperty({
		description: "Whether the message is private",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	isPrivate?: boolean;

	@ApiProperty({ description: "Source ID", required: false })
	@IsOptional()
	@IsString()
	sourceId?: string;

	@ApiProperty({ description: "Content type", required: false })
	@IsOptional()
	@IsString()
	contentType?: string;

	@ApiProperty({
		description: "Additional content attributes",
		required: false,
	})
	@IsOptional()
	@IsObject()
	contentAttributes?: Record<string, any>;

	@ApiProperty({ description: "Associated conversation", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootConversationDto)
	conversation?: ChatwootConversationDto;

	@ApiProperty({ description: "Associated inbox", required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootInboxDto)
	inbox?: ChatwootInboxDto;
}
