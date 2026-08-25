import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GlobalUnitConfigurationDto {
	@ApiProperty({
		description: "Urgent on-review letter escalation hour",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	numberOfSubUnits?: number;

	@ApiProperty({
		description: "Reference number for internal memo prefix",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	numberOfEmployeesPerUnit?: number;

	@ApiProperty({ description: "Reference number prefix", required: false })
	@IsNotEmpty()
	@IsString()
	unitId?: string;
}
