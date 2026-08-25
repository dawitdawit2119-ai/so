import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GlobalOrganizationConfigurationDto {
	@ApiProperty({
		description: "Urgent on-review letter escalation hour",
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	numberOfSubOrganizations?: number;

	@ApiProperty({
		description: "Reference number for internal memo prefix",
		required: false,
	})
	@Type(() => Number)
	@IsNumber()
	numberOfEmployeesPerOrganization?: number;

	@ApiProperty({ description: "Reference number prefix", required: false })
	@IsNotEmpty()
	@IsString()
	organizationId?: string;
}
