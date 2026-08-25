import {
	AssignFirstForSecondDTO,
	AssignSecondForFirstDTO,
} from "@/so/utils/crud/dtos/relation-crud.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Exclude, Transform, Type } from "class-transformer";
import {
	IsDateString,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
} from "class-validator";
import { standardizePhoneNumber } from "src/util/phone-number";
import { Expose } from "class-transformer";
import { EEmployeeStatus } from "@/so/utils/enums/user.enum";
import { EmployeeDto } from "./employee.dto";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";

export class InviteEmployeeToPositionDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	positionId: string;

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

export class AssignEmployeeToPositionDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	positionId: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	employeeId: string;

	@ApiProperty()
	@IsOptional()
	@IsString()
	userId: string;
}

export class AssignUserToPositionDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	positionId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	userId: string;
}

export class InactivateAnEmployeeDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	employeeId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	positionId: string;
}

export class TestNotificationDTO {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	text: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	phoneNumber: string;
}

export class AcceptDelegationDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	recordId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	delegateEmployeePositionId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	status: EIncomingWorkflowStatus;
}

export class DelegationDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	positionId: string;

	@ApiProperty({ required: false })
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	employeeId?: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	unitId: string;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@Type(() => Date)
	startDate?: Date;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@Type(() => Date)
	endDate?: Date;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	delegatorId?: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	delegationLetterId?: string;
}

export class ExtendDelegationDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	delegationId: string;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsNotEmpty()
	@Type(() => Date)
	endDate?: Date;
}

export class UpdateDelegationDateFromRecordDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	recordId: string;

	@ApiProperty({ type: String, format: "date-time" })
	@IsNotEmpty()
	@Type(() => Date)
	startDate: Date;

	@ApiProperty({ type: String, format: "date-time" })
	@IsNotEmpty()
	@Type(() => Date)
	endDate: Date;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	positionId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	@Transform(({ value }) => value.trim())
	employeeId: string;
}

export class EmployeeResponseDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the employee" })
	id: string;

	@Expose()
	@ApiProperty({ description: "Whether the employee is currently active" })
	isCurrent: boolean;

	@Expose()
	@ApiProperty({ description: "User Id" })
	userId: boolean;

	@Expose()
	@ApiProperty({ enum: EEmployeeStatus, description: "Employee status" })
	status: EEmployeeStatus;

	@Expose()
	@ApiProperty({
		description: "Localized name of the employee",
		type: LocaleValidationDto,
		additionalProperties: true,
	})
	name: LocaleValidationDto;
}

export class EmployeePositionDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the position" })
	id: string;

	@Expose()
	@ApiProperty({ description: "If this is a delegated position" })
	isDelegate: boolean;

	@Expose()
	@ApiProperty({ description: "If this is the current position" })
	isCurrent: boolean;

	@Expose()
	@ApiProperty({
		description: "Start date in Gregorian calendar",
		type: String,
		format: "date-time",
	})
	startDate?: Date;

	@Expose()
	@ApiProperty({ description: "Start date in Amharic calendar", type: String })
	amharicStartDate?: string;

	@Expose()
	@ApiProperty({
		description: "End date in Gregorian calendar",
		type: String,
		format: "date-time",
	})
	endDate?: Date;

	@Expose()
	@ApiProperty({ description: "End date in Amharic calendar", type: String })
	amharicEndDate?: string;

	@Expose()
	@ApiProperty({ description: "Unit identifier" })
	unitId: string;

	@Expose()
	@Type(() => EmployeeResponseDto) // ✅ ensures nested serialization
	@ApiProperty({
		type: () => EmployeeResponseDto,
		description: "Employee details",
	})
	employee: EmployeeResponseDto;
}

export class MyDelegatesQueryParamsDto extends QueryParamsDto<EmployeePosition> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	delegatedPosition?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	delegatedEmployee?: string;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	fromStartDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	toStartDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	fromEndDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	toEndDate?: Date;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	letterName?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	referenceNumber?: string;
}

export class MyDelegationsQueryParamsDto extends QueryParamsDto<EmployeePosition> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	delegatorPosition?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	delegatorEmployee?: string;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	fromStartDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	toStartDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	fromEndDate?: Date;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	toEndDate?: Date;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	letterName?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	referenceNumber?: string;
}

export class EndDelegationDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	comment?: string;
}
