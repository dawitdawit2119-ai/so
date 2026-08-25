import { ApiProperty } from "@nestjs/swagger";
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsOptional,
	IsUUID,
} from "class-validator";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ERecordSendingRuleRecipientType } from "@/so/entities/record/record/record-sending-rule.entity";

/** Replaces one cell of the sending-rules matrix for the current unit. */
export class ReplaceRecordSendingRulesDto {
	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	senderPositionTypeId?: string;

	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	senderPositionId?: string;

	@ApiProperty({ enum: ERecordType })
	@IsEnum(ERecordType)
	recordType: ERecordType;

	@ApiProperty({ type: [String], format: "uuid", required: false })
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	recipientPositionTypeIds?: string[];

	@ApiProperty({ type: [String], format: "uuid", required: false })
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	recipientPositionIds?: string[];

	@ApiProperty({ required: false, default: false })
	@IsOptional()
	@IsBoolean()
	allowExternalOrganizations?: boolean;

	@ApiProperty({ required: false, default: false })
	@IsOptional()
	@IsBoolean()
	applyToAllRecipients?: boolean;
}

/** Updates one individual permitted-recipient rule. */
export class UpdateRecordSendingRuleDto {
	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	senderPositionTypeId?: string;

	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	senderPositionId?: string;

	@ApiProperty({ enum: ERecordType })
	@IsEnum(ERecordType)
	recordType: ERecordType;

	@ApiProperty({ enum: ERecordSendingRuleRecipientType })
	@IsEnum(ERecordSendingRuleRecipientType)
	recipientType: ERecordSendingRuleRecipientType;

	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	recipientPositionTypeId?: string;

	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	recipientPositionId?: string;
}
