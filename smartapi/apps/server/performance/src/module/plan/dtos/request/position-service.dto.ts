import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty } from "class-validator";

export class PositionServiceRequestDto {
	@ApiProperty({ description: "Position ID", type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	positionId: string;

	@ApiProperty({ description: "Service ID", type: String, format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	serviceId: string;
}
