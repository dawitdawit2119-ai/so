import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsUUID } from "class-validator";

export class AccountConfigDto {
	@ApiProperty({ description: "Is MFA required for this account" })
	@IsBoolean()
	isMFARequired: boolean;

	@ApiProperty({ description: "The ID of the user" })
	@IsUUID()
	@IsNotEmpty()
	userId: string;
}

export class MyAccountConfigDto {
	@ApiProperty({ description: "Is MFA required for this account" })
	@IsBoolean()
	isMFARequired: boolean;

	userId: string;
}
