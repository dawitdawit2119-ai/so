import { Type } from "class-transformer";
import {
	IsString,
	IsNumber,
	IsOptional,
	IsBoolean,
	ValidateNested,
	IsISO8601,
} from "class-validator";
import { ChatwootAccountDto } from "./chatwoot-account.dto";
import { ChatwootContactDto } from "./chatwoot-contact.dto";
import {
	ChatwootConversationDto,
	BrowserAttributesDto,
} from "./chatwoot-conversation.dto";
import { ChatwootInboxDto } from "./chatwoot-inbox.dto";
import { ChatwootMessageDto } from "./chatwoot-message.dto";
import { UserDto } from "./chatwoot-user.dto";

export enum EChatwootEvent {
	ConversationCreated = "conversation_created",
	ConversationUpdated = "conversation_updated",
	ConversationStatusChanged = "conversation_status_changed",
	MessageCreated = "message_created",
	MessageUpdated = "message_updated",
	WebwidgetTriggered = "webwidget_triggered",
	ConversationTypingOn = "conversation_typing_on",
	ConversationTypingOff = "conversation_typing_off",
}

export type InferPolymorphicDto<
	TMap extends Record<string, abstract new (...args: any) => any>,
	TKey extends string,
> = {
	[K in keyof TMap]: { [P in TKey]: K } & InstanceType<TMap[K]>;
}[keyof TMap];

export class AttributeValueDto {
	@IsString()
	current_value: string;

	@IsString()
	previous_value: string;
}

export class AttributeDto {
	[key: string]: AttributeValueDto;
}

export class ConversationUpdatedDto extends ChatwootConversationDto {
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => AttributeDto)
	changed_attributes?: AttributeDto[];
}

export class InitiatedAtDto {
	@IsString()
	@IsISO8601()
	timestamp: string;
}

export class WebwidgetTriggeredEventInfoDto {
	@ValidateNested()
	@Type(() => InitiatedAtDto)
	initiated_at: InitiatedAtDto;

	@IsString()
	referer: string;

	@IsString()
	widget_language: string;

	@IsString()
	browser_language: string;

	@IsOptional()
	@ValidateNested()
	@Type(() => BrowserAttributesDto)
	browser: BrowserAttributesDto;
}

export class WebwidgetTriggeredDto {
	@IsNumber()
	id: string;

	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootContactDto)
	contact: ChatwootContactDto;

	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootInboxDto)
	inbox: ChatwootInboxDto;

	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootAccountDto)
	account: ChatwootAccountDto;

	@IsOptional()
	@ValidateNested()
	@Type(() => ChatwootConversationDto)
	current_conversation: ChatwootConversationDto;

	@IsString()
	source_id: string;

	@IsOptional()
	@ValidateNested()
	@Type(() => WebwidgetTriggeredEventInfoDto)
	event_info: WebwidgetTriggeredEventInfoDto;
}

export class ConversationTypingDto {
	@IsOptional()
	@ValidateNested()
	@Type(() => WebwidgetTriggeredEventInfoDto)
	conversation: ChatwootConversationDto;

	@IsOptional()
	@ValidateNested()
	@Type(() => UserDto)
	user?: UserDto;

	@IsOptional()
	@IsBoolean()
	is_private: boolean;
}

export const ChatwootEventDtoMap = {
	[EChatwootEvent.ConversationCreated]: ChatwootConversationDto,
	[EChatwootEvent.ConversationUpdated]: ConversationUpdatedDto,
	[EChatwootEvent.ConversationStatusChanged]: ChatwootConversationDto,
	[EChatwootEvent.MessageCreated]: ChatwootMessageDto,
	[EChatwootEvent.MessageUpdated]: ChatwootMessageDto,
	[EChatwootEvent.WebwidgetTriggered]: WebwidgetTriggeredDto,
	[EChatwootEvent.ConversationTypingOn]: ConversationTypingDto,
	[EChatwootEvent.ConversationTypingOff]: ConversationTypingDto,
};

export type ChatwootWebhookDto = InferPolymorphicDto<
	typeof ChatwootEventDtoMap,
	"event"
>;
