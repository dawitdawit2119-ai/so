import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class GetOrgStrParam {
	@ApiProperty({
		description: "name for the organization unit",
	})
	@IsNotEmpty()
	organizationUnit: string;

	// @ApiProperty({
	// 	description: "name for the organization type",
	// })
	// @IsNotEmpty()
	// organizationType: string;
}
