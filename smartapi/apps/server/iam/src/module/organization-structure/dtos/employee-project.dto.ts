import {
	AssignFirstForSecondDTO,
	AssignSecondForFirstDTO,
} from "@/so/utils/crud/dtos/relation-crud.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
} from "class-validator";

export class AssignProjectToEmployeeDto extends AssignSecondForFirstDTO {
	@ApiProperty({ default: true })
	@IsNotEmpty()
	isCurrent: boolean;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsNotEmpty()
	isProjectLead: boolean;

	@ApiProperty()
	@IsNotEmpty()
	@Type(() => Date)
	startDate?: Date;

	@ApiProperty({ required: false })
	@IsOptional()
	@Type(() => Date)
	endDate?: Date;
}

export class AssignEmployeeToProjectDto extends AssignFirstForSecondDTO {
	@ApiProperty({ default: true })
	@IsNotEmpty()
	isCurrent: boolean;

	@ApiProperty({ default: true })
	@IsNotEmpty()
	@IsBoolean()
	isProjectLead: boolean;

	@ApiProperty()
	@IsNotEmpty()
	@Type(() => Date)
	startDate?: Date;

	@ApiProperty({ required: false })
	@IsOptional()
	@Type(() => Date)
	endDate?: Date;
}
