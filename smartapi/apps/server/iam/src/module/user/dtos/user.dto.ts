import { ApiProperty } from "@nestjs/swagger";
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	isUUID,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	EUserDocument,
	EUserDocumentType,
	EUserStatus,
} from "@/so/utils/enums/user.enum";

export class UserDto {
	@ApiProperty({ format: "uuid", description: "Unique ID of the entity" })
	@IsUUID()
	@IsOptional()
	id: string;

	@ApiProperty({ format: "string", description: "Email" })
	@IsNotEmpty()
	@IsString()
	email: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class AssignOrgAdminDto {
	@ApiProperty({ format: "uuid", description: "Organization ID" })
	@IsNotEmpty()
	@IsUUID()
	organizationId: string;

	@ApiProperty({ format: "string", description: "UserUd of the user" })
	@IsNotEmpty()
	@IsUUID()
	userId: string;
}

export class AssignUnitAdminDto {
	@ApiProperty({ format: "uuid", description: "Organization ID" })
	@IsNotEmpty()
	@IsUUID()
	unitId: string;

	@ApiProperty({ format: "string", description: "UserUd of the user" })
	@IsNotEmpty()
	@IsUUID()
	userId: string;
}

export class UserDocumentDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID()
	documentId: string;

	@ApiProperty({ enum: EUserDocumentType })
	@IsNotEmpty()
	@IsEnum(EUserDocumentType)
	type: EUserDocumentType;

	userId: string;
}

export class UserDocumentApprovalDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsEnum(EUserDocument)
	status: EUserDocument;
}

export class UserApprovalDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsEnum(EUserStatus)
	status: EUserStatus;
}

export class DocumentaryRequirementDto {
	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ type: "boolean" })
	@IsNotEmpty()
	@IsBoolean()
	isOptional: boolean;

	@ApiProperty()
	@IsNotEmpty()
	@IsNumber()
	order: number;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsEnum(EUserDocumentType)
	type: EUserDocumentType;
}

export interface FaydaUserDto {
	"name#en": string;
	"name#am": string;
	"address#en": {
		"region#en": string;
		"woreda#en": string;
		"zone#en": string;
	};
	"address#am": {
		"region#am": string;
		"woreda#am": string;
		"zone#am": string;
	};
	"gender#am": string;
	"gender#en": string;
	picture: string;
	phone_number: string;
	sub: string;
	email: string;
}

export interface ETradeUserDto {
	MainGuid: string;
	OwnerTIN: string;
	DateRegistered: string;
	TradeName: string;
	LicenceNumber: string;
	Status: number;
	Capital: number;
	AssociateShortInfos: {
		Position: string;
		ManagerName: string;
		ManagerNameEng: string;
		Photo: string;
		MobilePhone: string;
		RegularPhone: string;
	}[];
	AddressInfo: {
		Region: string;
		Zone: string;
		Woreda: string;
		Kebele: string;
		HouseNo: string;
		MobilePhone: string;
		RegularPhone: string;
	};
	BusinessLicensingGroupMain: {
		MainGuid: string;
		BusinessMainGuid: string;
		MajorDivision: number;
		Division: number;
		MajorGroup: number;
		BGroup: number;
		SubGroup: number;
		Tinc: string;
		BusinessMain: string;
	}[];
	RenewedTo: string;
	RenewedToDateString: string;
	RenewalDate: string;
	RenewedFrom: string;
}
