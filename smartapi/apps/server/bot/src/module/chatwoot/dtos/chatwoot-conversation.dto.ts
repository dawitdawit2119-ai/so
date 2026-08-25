import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
	IsOptional,
	IsString,
	IsBoolean,
	IsNumber,
	IsArray,
	IsObject,
	ValidateNested,
} from "class-validator";
import { ChatwootContactInboxDto } from "./chatwoot-contact-inbox.dto";
import { ChatwootContactDto } from "./chatwoot-contact.dto";
import { ChatwootMessageDto } from "./chatwoot-message.dto";
import { UserDto } from "./chatwoot-user.dto";

/**
 * Represents browser metadata in the Chatwoot conversation.
 */
export class BrowserAttributesDto {
	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	deviceName?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	browserName?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	platformName?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	browserVersion?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	platformVersion?: string;
}

/**
 * Represents additional attributes of a Chatwoot conversation.
 */
export class AdditionalAttributesDto {
	@ApiProperty({ required: false, type: () => BrowserAttributesDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => BrowserAttributesDto)
	browser?: BrowserAttributesDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	referer?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	initiatedAt?: string;
}

/**
 * Represents meta info for a conversation (sender and assignee).
 */
export class ConversationMetaDto {
	@ApiProperty({ required: false, type: () => ChatwootContactDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootContactDto)
	sender?: ChatwootContactDto;

	@ApiProperty({ required: false, type: () => UserDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => UserDto)
	assignee?: UserDto;
}

/**
 * Represents a Chatwoot conversation object.
 */
export class ChatwootConversationDto {
	@ApiProperty({ description: "Chatwoot Conversation ID" })
	@Expose({ name: "id" })
	@IsNumber()
	chatwootId: number;

	@ApiProperty({ required: false, type: () => AdditionalAttributesDto })
	@Expose({ name: "additional_attributes" })
	@IsOptional()
	@ValidateNested()
	@Type(() => AdditionalAttributesDto)
	additionalAttributes?: AdditionalAttributesDto;

	@ApiProperty({ required: false })
	@Expose({ name: "can_reply" })
	@IsOptional()
	@IsBoolean()
	canReply?: boolean;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	channel?: string;

	@ApiProperty({ required: false })
	@Expose({ name: "inbox_id" })
	@IsOptional()
	@IsNumber()
	inboxId?: number;

	@ApiProperty({ required: false, type: () => ChatwootContactInboxDto })
	@Expose({ name: "contact_inbox" })
	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootContactInboxDto)
	contactInbox?: ChatwootContactInboxDto;

	// @ApiProperty({ required: false, type: () => [ChatwootMessageDto] })
	// @IsOptional()
	// @IsArray()
	// @ValidateNested({ each: true })
	// @Type(() => ChatwootMessageDto)
	// messages?: ChatwootMessageDto[];

	@ApiProperty({ required: false, type: () => ConversationMetaDto })
	@IsOptional()
	@IsObject()
	@ValidateNested()
	@Type(() => ConversationMetaDto)
	meta?: ConversationMetaDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	status?: string;

	@ApiProperty({ required: false })
	@Expose({ name: "unread_count" })
	@IsOptional()
	@IsNumber()
	unreadCount?: number;

	@ApiProperty({ required: false })
	@Expose({ name: "agent_last_seen_at" })
	@IsOptional()
	@IsNumber()
	agentLastSeenAt?: number;

	@ApiProperty({ required: false })
	@Expose({ name: "contact_last_seen_at" })
	@IsOptional()
	@IsNumber()
	contactLastSeenAt?: number;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsNumber()
	timestamp?: number;

	@ApiProperty({ required: false })
	@Expose({ name: "account_id" })
	@IsOptional()
	@IsNumber()
	accountId?: number;
}

export class CreateChatwootConversationDto {
	@ApiProperty({ description: "Chatwoot Conversation ID" })
	@IsNumber()
	chatwootId: number;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	channel?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	status?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsNumber()
	accountId?: number;

	@ApiProperty({ required: false, type: () => AdditionalAttributesDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => AdditionalAttributesDto)
	additionalAttributes?: AdditionalAttributesDto;
}

export class UpdateChatwootConversationDto {
	@ApiProperty({ description: "Chatwoot Conversation ID" })
	@IsNumber()
	chatwootId: number;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	status?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsBoolean()
	canReply?: boolean;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsNumber()
	unreadCount?: number;

	@ApiProperty({ required: false, type: () => ConversationMetaDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => ConversationMetaDto)
	meta?: ConversationMetaDto;
}
