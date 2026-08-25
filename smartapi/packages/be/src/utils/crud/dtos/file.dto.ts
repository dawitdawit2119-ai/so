import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty } from "class-validator";

export class IsCurrentUpdateDto {
	@ApiProperty({
		description: "A boolean",
	})
	@IsBoolean()
	@IsNotEmpty()
	isCurrent: boolean;
}
