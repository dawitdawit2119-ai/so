import { Chat } from "@/so/entities/chronicle/chat/chat.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID } from "class-validator";

export class CreateChatDto {
	@ApiProperty()
	@IsString()
	message: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	recipientId?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	planId?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	employeePlanId?: string;

	senderId: string;
	unitId: string;
}

export class UpdateChatDto {
	@ApiProperty()
	@IsString()
	message: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	recipientId?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	planId?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	employeePlanId?: string;
}

export class ChatParamsDto extends QueryParamsDto<Chat> {
	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	planId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	employeePlanId?: string;
}
