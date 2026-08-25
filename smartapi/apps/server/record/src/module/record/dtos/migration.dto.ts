import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { ERecordStatus } from "@/so/utils/enums/statuses/record-status.enum";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsDateString,
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export enum ERecordMigrationStatus {
	Draft = "Draft",
	Forwarded = "Forwarded",
	Approved = "Approved",
	Accepted = "Accepted",
	Adjustment = "Adjustment",
	Rejected = "Rejected",
	Returned = "Returned",
	Sent = "Sent",
}

export class OutgoingInstanceMigrationDto {
	@ApiProperty({ required: false, description: "Current step ID" })
	@IsOptional()
	@IsString()
	currentStepId?: string;

	@ApiProperty({ required: false, description: "Username of dispatcher" })
	@IsOptional()
	@IsString()
	dispatchedBy?: string;

	@ApiProperty({ required: false, description: "Username of dispatcher" })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	// @IsDateString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	dispatchedAt?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	taskStatus?: string;
}

export class IncomingInstanceMigrationDto1 {
	@ApiProperty({ required: false, description: "Username of dispatcher" })
	@IsOptional()
	@IsString()
	assignedToUsername?: string;

	@ApiProperty({ required: false, description: "Username of dispatcher" })
	@IsOptional()
	@IsString()
	assignedToPosition?: string;

	@ApiProperty({ required: false, description: "Username of Assigner" })
	@IsOptional()
	@IsString()
	assignerUsername?: string;

	@ApiProperty({ required: false, description: "comment" })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	// @IsDateString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	assignedAt?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	taskStatus?: string;
}

export class OutgoingHistoryMigrationDto {
	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	action?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	username?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	positionKey?: string;
}

export class IncomingInstanceMigrationDto {
	@ApiProperty({ enum: EIncomingWorkflowStatus, required: false })
	@IsOptional()
	@IsEnum(EIncomingWorkflowStatus)
	status?: EIncomingWorkflowStatus;

	@ApiPropertyOptional({
		description: "ISO string of creation date",
		nullable: true,
	})
	@IsString()
	@IsOptional()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	assignedAt?: Date;

	@ApiProperty({ required: false })
	@IsNotEmpty()
	@IsString()
	id?: number;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	comment?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	parentAssignmentId?: number;

	@ApiProperty()
	@IsString()
	assignerUsername: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	assigneeUsername?: string;

	@ApiProperty()
	@IsString()
	assigneePositionKey: string;
}

export class ContentMigrationDto {
	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	body?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	subject?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	date?: string;

	@ApiProperty({ required: false, type: [String] })
	@IsOptional()
	@Transform(({ value }) => {
		if (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0
		) {
			return [];
		}
		return value;
	})
	@IsArray()
	@IsString({ each: true })
	nonSmartOfficeReceiverCCs?: string[] | null;

	@ApiProperty({ required: false, type: [String] })
	@IsOptional()
	@Transform(({ value }) => {
		if (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0
		) {
			return [];
		}
		return value;
	})
	@IsArray()
	@IsString({ each: true })
	nonSmartOfficeReceivers?: string[] | null;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	nonSmartOfficeReceiverEmployeeCCs?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	sincerelyText?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	prefix?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	suffix?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	prefixCC?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	suffixCC?: string;

	// These can be arrays OR objects (migration data is inconsistent)
	@ApiProperty({ required: false, type: [String] })
	@IsOptional()
	@Transform(({ value }) => {
		if (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0
		) {
			return [];
		}
		return value;
	})
	receiverEmployees?: string[] | Record<string, any>;

	@ApiProperty({ required: false, type: [String] })
	@IsOptional()
	@Transform(({ value }) => {
		if (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0
		) {
			return [];
		}
		return value;
	})
	receiverPositions?: string[] | Record<string, any>;

	@ApiProperty({ required: false, type: [String] })
	@IsOptional()
	@Transform(({ value }) => {
		if (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0
		) {
			return [];
		}
		return value;
	})
	ccPosition?: string[];

	@ApiProperty({ type: [MinioFileOptions], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	attachements?: MinioFileOptions[];

	@ApiProperty({ type: [OutgoingInstanceMigrationDto], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => OutgoingInstanceMigrationDto)
	outgoingInstances?: OutgoingInstanceMigrationDto[];

	// @ApiProperty({ type: [IncomingInstanceMigrationDto], required: false })
	// @IsOptional()
	// @ValidateNested({ each: true })
	// @Type(() => IncomingInstanceMigrationDto)
	// incomingInstances?: IncomingInstanceMigrationDto[];

	@ApiProperty({ type: [OutgoingHistoryMigrationDto], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => OutgoingHistoryMigrationDto)
	outgoingHistories?: OutgoingHistoryMigrationDto[];
}

// incoming-instance-migration.dto.ts

export class CreateIncomingDto {
	@ApiPropertyOptional({
		description: "Reference number of the incoming record",
		nullable: true,
	})
	@IsString()
	@IsOptional()
	referenceNumber?: string;

	@ApiPropertyOptional({
		description: "Letter number of the incoming record",
		nullable: true,
	})
	@IsString()
	@IsOptional()
	letterNumber?: string;

	@ApiPropertyOptional({
		description: "Letter number of the incoming record",
		nullable: true,
	})
	@IsString()
	@IsNotEmpty()
	id?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	unitKey?: string;

	@ApiPropertyOptional({
		description: "Metadata for the record",
		type: () => Object,
		nullable: true,
		example: {
			organizationName: { en: "Some Org", am: "አንድ ድርጅት" },
			deliveredBy: { en: "john.doe", am: "ጆን ዶ" },
			uploadedBy: {
				am: "ጆን ዶ",
				en: "John Doe",
			},
		},
	})
	@IsOptional()
	metadata?: {
		organizationName: any; // Replace 'any' with LocaleValidationDto if imported
		deliveredBy?: any; // Replace 'any' with LocaleValidationDto if imported
		uploadedBy?: any;
	};

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	createdAt?: string;

	@ApiPropertyOptional({ description: "A comment on the item", nullable: true })
	@IsString()
	@IsOptional()
	comment?: string;

	@ApiPropertyOptional({
		description: "Dispatched date in ISO string",
		nullable: true,
	})
	@IsString()
	@IsOptional()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	dispatchedDate?: Date;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	dispatchedBy?: string;

	@ApiProperty({
		description: "Subject of the incoming record",
	})
	@IsString()
	@IsNotEmpty()
	subject: string;

	@ApiPropertyOptional({
		description: "Body/content of the incoming record",
		nullable: true,
	})
	@IsString()
	@IsOptional()
	body?: string;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: [MinioFileOptions], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	attachments?: MinioFileOptions[];

	@ApiProperty({ type: [IncomingInstanceMigrationDto], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => IncomingInstanceMigrationDto)
	incomingInstances?: IncomingInstanceMigrationDto[];
}

export class RecordMigrationDto {
	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	createdAt?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	dispatchedDate?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	dispatchedBy?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	completedBy?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	completedDate?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	@Transform(({ value }) => {
		if (typeof value === "string" && value.startsWith("/Date(")) {
			const timestamp = Number.parseInt(
				value.replace(/\/Date\((\d+)\)\//, "$1"),
				10,
			);
			return new Date(timestamp).toISOString();
		}
		return value;
	})
	submittedDate?: string;

	@ApiProperty({ required: true })
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "number" ? value.toString() : value,
	)
	@IsString()
	id?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	letterNumber?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	referenceNumber?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	initiatorId?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	preferredLanguage?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	recordTypeKey?: string;

	@ApiProperty({ required: false })
	@IsString()
	statusKey?: ERecordStatus;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	unitKey?: string;

	@ApiProperty({
		required: false,
		type: Object,
		example: {
			organizationName: "Some Org",
			deliveredBy: "john.doe",
			uploadedBy: {
				am: "ጆን ዶ",
				en: "John Doe",
			},
		},
	})
	@IsOptional()
	metadata?: {
		organizationName?: string;
		deliveredBy?: string;
		uploadedBy?: any;
	};

	@ApiProperty({ type: [ContentMigrationDto], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => ContentMigrationDto)
	content?: ContentMigrationDto[];

	@ApiProperty({ type: [String], required: false })
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	receivingUnitKeys?: string[];

	@ApiProperty({ type: [IncomingInstanceMigrationDto], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => IncomingInstanceMigrationDto)
	incomingInstances?: IncomingInstanceMigrationDto[];

	@ApiProperty({ type: [MinioFileOptions], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	attachments?: MinioFileOptions[];

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class FileInfoMigrationDto {
	@ApiProperty({ type: [MinioFileOptions], required: false })
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MinioFileOptions)
	attachments?: MinioFileOptions[];

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class CreateUserDto {
	@ApiProperty({
		example: "meseretThousing",
		description: "Unique username for login",
	})
	@IsString()
	@IsNotEmpty()
	userName: string;

	@ApiProperty({
		example: "Meseret Tsigaw",
		description: "English full name",
	})
	@IsString()
	@IsNotEmpty()
	englishName: string;

	@ApiProperty({
		example: "Meseret Tsigaw",
		description: "Amharic full name",
	})
	@IsString()
	@IsNotEmpty()
	amharicName: string;

	@ApiProperty({
		example: "የቤቶች ልማትና አስተዳደር ቢሮ የቢሮ ኃላፊ ኤክስኩቲቭ ሴክሬተሪ II",
		description: "Position key or job title",
	})
	@IsString()
	@IsNotEmpty()
	positionKey: string;
}

export class CreateUsersFromArrayDto {
	@ApiProperty({
		description: "Unit key where users will be created",
		example: "CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT",
	})
	@IsString()
	unitKey: string;

	@ApiProperty({
		description: "Position key where users will be created",
		example: "uuid",
	})
	@IsString()
	positionId: string;

	@ApiProperty({
		description: "List of usernames to create",
		example: ["john.doe", "jane.smith", "abel.mesfin"],
		type: [String],
	})
	@IsArray()
	@ArrayNotEmpty()
	@IsString({ each: true })
	users: string[];
}

export class CreatePositionsFromArrayDto {
	@ApiProperty({
		description: "Unit key where users will be created",
		example: "CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT",
	})
	@IsString()
	unitKey: string;

	@ApiProperty({
		description: "Position key where users will be created",
		example: "MANAGER",
	})
	@IsString()
	positionId: string;

	@ApiProperty({
		description: "List of usernames to create",
		example: ["john.doe", "jane.smith", "abel.mesfin"],
		type: [String],
	})
	@IsArray()
	@ArrayNotEmpty()
	@IsString({ each: true })
	positions: string[];
}

export class DevDbConfig {
	@ApiProperty()
	@IsString()
	host: string;

	@ApiProperty()
	@IsNumber()
	port: number;

	@ApiProperty()
	@IsString()
	dbname: string;

	@ApiProperty()
	@IsString()
	user: string;

	@ApiProperty()
	@IsString()
	password: string;
}

export class DevMinioConfig {
	@ApiProperty()
	@IsString()
	endPoint: string;

	@ApiProperty()
	@IsNumber()
	port: number;

	@ApiProperty()
	@IsBoolean()
	useSSL: boolean;

	@ApiProperty()
	@IsString()
	accessKey: string;

	@ApiProperty()
	@IsString()
	secretKey: string;

	@ApiProperty()
	@IsString()
	bucketName: string;
}

export class MigrateIamOrganizationDto {
	@ApiProperty({ description: "Organization ID to migrate" })
	@IsUUID()
	organizationId: string;

	@ApiProperty({ type: () => DevDbConfig })
	@ValidateNested()
	@Type(() => DevDbConfig)
	devDb: DevDbConfig;

	@ApiProperty({ type: () => DevMinioConfig })
	@ValidateNested()
	@Type(() => DevMinioConfig)
	devMinio: DevMinioConfig;
}

export class MigrateOrganizationFilesDto {
	@ApiProperty({ description: "Unit ID (iam.units.id) whose files to migrate" })
	@IsUUID()
	unitId: string;

	@ApiProperty({ type: () => DevMinioConfig })
	@ValidateNested()
	@Type(() => DevMinioConfig)
	devMinio: DevMinioConfig;
}
