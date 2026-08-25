import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	LocaleExposeDto,
	LocaleValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";
import { EPReferredLanguage } from "@/so/utils/enums/statuses/record-type.enum";
import { EEmployeeStatus, EUserStatus } from "@/so/utils/enums/user.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class EmployeeDto {
	@ApiProperty({ format: "uuid", description: "Unique identifier" })
	@IsUUID()
	@IsOptional()
	id: string;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	username: string;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	@IsOptional()
	sharepointId: string;

	@ApiProperty({
		description: "Foreign key to organization",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	organizationId?: string;
}

export class EmployeeResponseDto {
	@Expose()
	@ApiProperty({ format: "uuid" })
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleExposeDto;

	@Expose()
	@ApiProperty()
	@IsBoolean()
	isCurrent: boolean;

	@Expose()
	@ApiProperty({ format: "uuid" })
	@IsString()
	userId?: string;

	@Expose()
	@ApiProperty({ enum: EEmployeeStatus })
	status: EEmployeeStatus;
}

class UserResponseDto {
	@Expose()
	@ApiProperty({ format: "uuid" })
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleExposeDto;

	@Expose()
	@ApiProperty()
	email: string;
}

class PositionResponseDto {
	@Expose()
	@ApiProperty({ format: "uuid" })
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleExposeDto;
}

class EmployeePositionResponseDto {
	@Expose()
	@ApiProperty({ format: "uuid" })
	id: string;

	@Expose()
	@ApiProperty()
	position: PositionResponseDto;
}

export class ActiveEmployeeResponseDto {
	@Expose()
	@ApiProperty({ format: "uuid" })
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleExposeDto;

	@Expose()
	@ApiProperty()
	user: UserResponseDto;

	@Expose()
	@Type(() => EmployeePositionResponseDto)
	@ApiProperty({
		type: () => EmployeePositionResponseDto,
		isArray: true,
		description: "List of Employee Position",
	})
	employeePositions: EmployeePositionResponseDto[];
}

export class PositionEmployeeParamsDto {
	@ApiPropertyOptional()
	@IsString()
	@IsUUID()
	positionId?: string;
}

export class GenerateVerificationCodesDto {
	@ApiProperty({ type: [String], format: "uuid" })
	@IsArray()
	@IsUUID(4, { each: true })
	employeeIds: string[];
}

export class EmployeeParamsDto extends QueryParamsDto<Employee> {
	@ApiPropertyOptional({ enum: EUserStatus })
	@IsEnum(EUserStatus)
	@IsOptional()
	userStatus?: EUserStatus;

	@ApiPropertyOptional({
		enum: EPReferredLanguage,
		description:
			"Locale key used to sort by employee.name JSONB (defaults to Amharic / am)",
	})
	@IsOptional()
	@IsEnum(EPReferredLanguage)
	preferredLanguage?: EPReferredLanguage;
}
