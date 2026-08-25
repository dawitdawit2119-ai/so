import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateRecordForwardRouteDto {
	@ApiProperty({
		description: "The ID of the current position",
		example: "550e8400-e29b-41d4-a716-446655440000",
	})
	@IsUUID()
	@IsNotEmpty()
	currentPositionId: string;

	@ApiProperty({
		description: "The ID of the target position",
		example: "550e8400-e29b-41d4-a716-446655440001",
	})
	@IsUUID()
	@IsNotEmpty()
	targetPositionId: string;
}

export class UpdateRecordForwardRouteDto {
	@ApiProperty({
		description: "The ID of the current position",
		example: "550e8400-e29b-41d4-a716-446655440000",
	})
	@IsUUID()
	currentPositionId: string;

	@ApiProperty({
		description: "The ID of the target position",
		example: "550e8400-e29b-41d4-a716-446655440001",
	})
	@IsUUID()
	targetPositionId: string;
}
