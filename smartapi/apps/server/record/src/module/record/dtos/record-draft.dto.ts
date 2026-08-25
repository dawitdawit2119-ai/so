import { Transform, Type } from "class-transformer";
import {
	IsArray,
	IsBoolean,
	IsDate,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EPReferredLanguage,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { ERecordCC } from "@/so/utils/enums/statuses/record-type.enum";
import { RecordReceiversDto } from "./record.dto";

class PdfContentDto {
	@ApiProperty()
	@IsBoolean()
	isWithDelegateSignature: boolean;

	@ApiProperty({})
	@IsString()
	@IsOptional()
	delegatorName?: string;

	@ApiProperty({})
	@IsString()
	@IsOptional()
	body: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	date: string;

	@ApiProperty()
	@IsArray()
	@IsOptional()
	internalCC: string[];

	@ApiProperty()
	@IsArray()
	@IsOptional()
	externalCC: string[];

	@ApiProperty()
	@IsString()
	@IsOptional()
	prefixCC?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	suffixCC?: string;

	@ApiProperty()
	@IsArray()
	@IsOptional()
	from: string[];

	@ApiProperty()
	@IsString()
	@IsOptional()
	subject: string;

	@ApiProperty({
		type: [String],
		required: false,
		description:
			"IAM position type ids or keys — preview resolves these into CC recipients",
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@IsNotEmpty({ each: true })
	ccPositionTypeIds?: string[];

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => RecordReceiversDto)
	@IsOptional()
	ccList?: RecordReceiversDto[];

	@ApiProperty()
	@IsString()
	@IsOptional()
	sincerelyText?: string;

	@ApiProperty()
	@IsArray()
	@IsOptional()
	to: string[];

	@ApiProperty()
	@IsString()
	@IsOptional()
	prefix?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	suffix?: string;

	@ApiProperty({ type: () => MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	@IsOptional()
	seal?: MinioFileOptions;

	@ApiProperty({ type: () => [MinioFileOptions] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	@IsOptional()
	signatures?: MinioFileOptions[];

	@ApiProperty({ type: () => [MinioFileOptions] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	@IsOptional()
	stamps?: MinioFileOptions[];

	recordTags: string[];
}

export class DelegationDto {
	@ApiProperty()
	@IsString()
	employeePositionId: string;

	@ApiProperty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	from: Date;

	@ApiProperty()
	@IsDate()
	@Transform(({ value }) => new Date(value))
	to: Date;
}

export class DelegationRecordCCDto {
	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	positionId?: string;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsOptional()
	@IsUUID("4")
	employeePositionId?: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsNotEmpty()
	@IsUUID("4")
	unitId: string;

	@ApiProperty({ enum: ERecordCC })
	@IsEnum(ERecordCC)
	type: ERecordCC;
}

export class UpdateDelegationDateRangeDto {
	@ApiProperty()
	@IsString()
	@IsOptional()
	locale?: EPReferredLanguage;

	@ApiProperty()
	@IsString()
	@IsOptional()
	employeePositionId?: string;

	@ApiProperty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	from: Date;

	@ApiProperty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	to: Date;

	@ApiProperty({ type: [DelegationRecordCCDto], required: false })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => DelegationRecordCCDto)
	cc?: DelegationRecordCCDto[];

	@ApiProperty({
		type: [String],
		required: false,
		description:
			"IAM position type ids or keys — all current approved employees with these types are added to CC",
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@IsNotEmpty({ each: true })
	ccPositionTypeIds?: string[];

	@ApiProperty({ required: false })
	@IsUUID("4")
	@IsOptional()
	signatureId?: string;

	@ApiProperty({ required: false })
	@IsUUID("4")
	@IsOptional()
	stampId?: string;
}

export class DelegationRecordDto {
	@ApiProperty({ enum: ["am", "en"], default: "am" })
	@IsString()
	@IsOptional()
	locale?: EPReferredLanguage;

	@ApiProperty()
	@ValidateNested()
	@Type(() => DelegationDto)
	delegationDto: DelegationDto;

	@ApiProperty()
	@IsUUID("4")
	@IsNotEmpty()
	signatureId: string;

	@ApiProperty()
	@IsUUID("4")
	@IsNotEmpty()
	stampId: string;

	@ApiProperty({ type: [DelegationRecordCCDto], required: false })
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => DelegationRecordCCDto)
	cc?: DelegationRecordCCDto[];

	@ApiProperty({
		type: [String],
		required: false,
		description:
			"IAM position type ids or keys — all current approved employees with these types are added to CC",
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@IsNotEmpty({ each: true })
	ccPositionTypeIds?: string[];
}

export class TDelegationApiPayload {
	positionId: string;
	employeeId: string;
	unitId: string;
	startDate?: Date;
	endDate?: Date;
	delegatorId?: string;
	delegationLetterId?: string;
}

export class DraftRecordDto {
	@ApiProperty({ type: LocaleValidationDto, isArray: true })
	@ValidateNested({ each: true })
	@IsArray()
	@IsOptional()
	collaborators: LocaleValidationDto[];

	@ApiProperty({ enum: Object.values(EPReferredLanguage) })
	@IsString()
	preferredLanguage: EPReferredLanguage;

	@ApiProperty({ type: () => PdfContentDto })
	@ValidateNested()
	@Type(() => PdfContentDto)
	content: PdfContentDto;

	@ApiProperty({ type: () => MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	@IsOptional()
	header: MinioFileOptions;

	@ApiProperty({ type: () => MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	@IsOptional()
	footer: MinioFileOptions;

	@ApiProperty({ type: () => MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	@IsOptional()
	seal: MinioFileOptions;

	@ApiProperty({ enum: ERecordType })
	@IsString()
	@IsEnum(ERecordType)
	recordType: ERecordType;

	@ApiProperty({ type: () => [MinioFileOptions] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	@IsOptional()
	stamps?: MinioFileOptions[];

	@ApiProperty()
	@IsString()
	unitId: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	referenceNumber?: string;

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => RecordReceiversDto)
	receiverList?: RecordReceiversDto[];

	@ApiProperty({ type: [RecordReceiversDto] })
	@IsArray()
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => RecordReceiversDto)
	forYourReferenceList?: RecordReceiversDto[];

	/** Per-record layout delta for draft preview (letter-layout-config, letter-page-margin). */
	@ApiProperty({ required: false })
	@IsOptional()
	layoutOverrides?: { [key: string]: unknown } | null;

	@ApiProperty({ type: Boolean, required: false, default: false })
	@IsBoolean()
	@IsOptional()
	isForAll?: boolean;

	@ApiProperty({
		type: [String],
		required: false,
		description:
			"IAM position type ids or keys — preview resolves these into CC recipients (same field as create/update)",
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@IsNotEmpty({ each: true })
	ccPositionTypeIds?: string[];
}
