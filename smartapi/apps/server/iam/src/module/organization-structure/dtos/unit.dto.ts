import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPReferredLanguage } from "@/so/utils/enums/statuses/record-type.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { standardizePhoneNumber } from "src/util/phone-number";

export class CurrentUnitEmployeesQueryDto {
	@ApiPropertyOptional({
		enum: EPReferredLanguage,
		description:
			"Locale key used to sort by employee.name JSONB (defaults to Amharic / am)",
	})
	@IsOptional()
	@IsEnum(EPReferredLanguage)
	preferredLanguage?: EPReferredLanguage;
}

export class UnitDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	key: string;

	@ApiProperty({
		description: "Foreign key to organization",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	organizationId?: string;

	@ApiProperty({
		description: "Parent unit ID",
		required: false,
	})
	@IsOptional()
	@IsString()
	parentUnitId?: string;
}

export class CreateBranchUnitDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	key: string;

	@ApiProperty({ description: "Unit ID" })
	@IsString()
	@IsNotEmpty()
	unitId: string;
}

export class AddReferenceNumberDto {
	@ApiProperty({ description: "Reference number prefix" })
	@IsString()
	@IsNotEmpty()
	referenceNumberPrefix: string;
}

export class RelateUnitToUnitDto {
	@ApiProperty({ description: "Unit ID" })
	@IsString()
	@IsNotEmpty()
	unitId: string;

	@ApiProperty({ description: "New parent unit ID" })
	@IsString()
	@IsNotEmpty()
	newParentUnitId: string;
}

export class CreateUnitAdminDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	unitId: string;

	@ApiProperty()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	username: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	@ApiProperty()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	email: string;

	@ApiProperty({ type: LocaleValidationDto })
	@IsNotEmpty()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class UpdatePeopleOperationDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	username?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@Transform(({ value }) =>
		typeof value === "string" ? standardizePhoneNumber(value) : value,
	)
	phoneNumber?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	email?: string;

	@ApiPropertyOptional({ type: LocaleValidationDto })
	@IsOptional()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	unitId?: string;
}
