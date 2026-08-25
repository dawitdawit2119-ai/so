import { IsNotEmpty, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UnitRepositoryQueryDto {
	@ApiProperty()
	@IsUUID()
	@IsNotEmpty()
	unitId: string;
}
