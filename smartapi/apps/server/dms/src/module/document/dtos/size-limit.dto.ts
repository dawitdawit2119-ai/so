import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsUUID, Min } from "class-validator";

class BaseSizeLimitDto {
	@ApiProperty({ description: "Max allowed storage in bytes", minimum: 0 })
	@IsNumber()
	@Type(() => Number)
	@Min(0)
	storageLimitBytes: number;

	// @ApiProperty({ description: "Current used storage in bytes", minimum: 0 })
	// @IsNumber()
	// @Type(() => Number)
	// @Min(0)
	// storageUsedBytes: number;
}

export class OrganizationSizeLimitDto extends BaseSizeLimitDto {
	@ApiProperty({ description: "Organization ID", format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	organizationId: string;
}

export class UnitSizeLimitDto extends BaseSizeLimitDto {
	@ApiProperty({ description: "Unit ID", format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	unitId: string;

	@ApiProperty({
		description:
			"Maximum size in bytes for one file uploaded by this unit. Omit to use the 500 MB default.",
		minimum: 1,
		required: false,
	})
	@IsOptional()
	@IsNumber()
	@Type(() => Number)
	@Min(1)
	maxFileUploadBytes?: number;
}

export class PositionSizeLimitDto extends BaseSizeLimitDto {
	@ApiProperty({ description: "Position ID", format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	positionId: string;
}

export class EmployeePositionSizeLimitDto extends BaseSizeLimitDto {
	@ApiProperty({ description: "Employee position ID", format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	employeePositionId: string;
}

export class UserSizeLimitDto extends BaseSizeLimitDto {
	@ApiProperty({ description: "User ID", format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	userId: string;
}
