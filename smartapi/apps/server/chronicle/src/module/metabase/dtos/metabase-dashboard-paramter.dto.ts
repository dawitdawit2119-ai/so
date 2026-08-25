import { ValueOptionValidationDto } from "@/so/entities/chronicle/metabase/metabase-dashboard-parameter.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EMetabaseDateFilterOperator,
	EMetabaseNumberFilterOperator,
	EMetabaseParameterType,
	EMetabaseStringFilterOperator,
	EMetabaseTimeGroupingOption,
} from "@/so/utils/enums/metabase/metabase.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class CreateMetabaseDashboardParameterDto {
	@ApiProperty({ description: "Key" })
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({
		enum: EMetabaseParameterType,
		description: "Metabase Parameter type",
	})
	@IsNotEmpty()
	@IsEnum(EMetabaseParameterType)
	parameterType: EMetabaseParameterType;

	@ApiProperty({
		enum: EMetabaseDateFilterOperator,
		description: "Metabase Date Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseDateFilterOperator)
	dateFilterOperator: EMetabaseDateFilterOperator;

	@ApiProperty({
		enum: EMetabaseStringFilterOperator,
		description: "Metabase String Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseStringFilterOperator)
	stringFilterOperator: EMetabaseStringFilterOperator;

	@ApiProperty({
		enum: EMetabaseNumberFilterOperator,
		description: "Metabase Number Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseNumberFilterOperator)
	numberFilterOperator: EMetabaseNumberFilterOperator;

	@ApiProperty({
		enum: EMetabaseTimeGroupingOption,
		description: "Metabase Time Group Option",
	})
	@IsOptional()
	@IsEnum(EMetabaseTimeGroupingOption)
	timeGroupingOption: EMetabaseTimeGroupingOption;

	@ApiProperty({ description: "Is Array" })
	@IsNotEmpty()
	@IsBoolean()
	isArray: boolean;

	@ApiProperty({ description: "Options Api" })
	@IsOptional()
	@IsString()
	optionsApi: string;

	@ApiProperty({ description: "Options Selected Field" })
	@IsOptional()
	@IsString()
	optionsSelectedField: string;

	@ApiProperty({
		description: "Options Selected Field",
		type: String,
		isArray: true,
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	optionsDisplayColumns: string[];

	@ApiProperty({ type: [ValueOptionValidationDto] })
	@ValidateNested()
	@Type(() => ValueOptionValidationDto)
	valueOptions: ValueOptionValidationDto[];

	@ApiProperty({ format: "uuid", description: "Metabase Dashboard ID" })
	@IsNotEmpty()
	@IsUUID()
	metabaseDashboardId: string;
}

export class UpdateMetabaseDashboardParameterDto {
	@ApiProperty({ description: "Key" })
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({
		enum: EMetabaseParameterType,
		description: "Metabase Parameter type",
	})
	@IsNotEmpty()
	@IsEnum(EMetabaseParameterType)
	parameterType: EMetabaseParameterType;

	@ApiProperty({
		enum: EMetabaseDateFilterOperator,
		description: "Metabase Date Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseDateFilterOperator)
	dateFilterOperator: EMetabaseDateFilterOperator;

	@ApiProperty({
		enum: EMetabaseStringFilterOperator,
		description: "Metabase String Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseStringFilterOperator)
	stringFilterOperator: EMetabaseStringFilterOperator;

	@ApiProperty({
		enum: EMetabaseNumberFilterOperator,
		description: "Metabase Number Filter Operator",
	})
	@IsOptional()
	@IsEnum(EMetabaseNumberFilterOperator)
	numberFilterOperator: EMetabaseNumberFilterOperator;

	@ApiProperty({
		enum: EMetabaseTimeGroupingOption,
		description: "Metabase Time Group Option",
	})
	@IsOptional()
	@IsEnum(EMetabaseTimeGroupingOption)
	timeGroupingOption: EMetabaseTimeGroupingOption;

	@ApiProperty({ description: "Is Array" })
	@IsNotEmpty()
	@IsString()
	isArray: string;

	@ApiProperty({ description: "Options Api" })
	@IsOptional()
	@IsString()
	optionsApi: string;

	@ApiProperty({ description: "Options Selected Field" })
	@IsOptional()
	@IsString()
	optionsSelectedField: string;

	@ApiProperty({
		description: "Options Selected Field",
		type: String,
		isArray: true,
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	optionsDisplayColumns: string[];

	@ApiProperty({ type: [ValueOptionValidationDto] })
	@ValidateNested()
	@Type(() => ValueOptionValidationDto)
	valueOptions: ValueOptionValidationDto[];

	@ApiProperty({ format: "uuid", description: "Metabase Dashboard ID" })
	@IsNotEmpty()
	@IsUUID()
	metabaseDashboardId: string;
}
