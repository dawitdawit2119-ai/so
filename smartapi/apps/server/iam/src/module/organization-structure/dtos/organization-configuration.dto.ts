import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsOptional, IsUUID } from "class-validator";

export class OrganizationConfigurationDto {
	@ApiProperty({
		description: "Can start receiving record",
		required: false,
	})
	@IsOptional()
	canStartReceivingRecord?: boolean;

	@ApiProperty({
		description: "Can create branch by itself",
		required: false,
	})
	@IsOptional()
	canCreateBranchByItself: boolean;

	@ApiProperty({
		description: "Maximum number of units",
		required: false,
	})
	@IsOptional()
	maximumNumberOfUnits: number;

	@ApiProperty({ description: "Can receive complaint", required: false })
	@IsOptional()
	@IsBoolean()
	canReceiveComplaint?: boolean;

	@ApiProperty({
		format: "uuid",
		description: "Organization Id",
	})
	@IsNotEmpty()
	@IsUUID()
	organizationId: string;
}
