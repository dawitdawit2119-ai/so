import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsInt } from "class-validator";

export class RecordStatusDto {
	@ApiProperty()
	@IsInt()
	id: number;

	@ApiProperty()
	@IsString()
	key: string;

	@ApiProperty()
	name: Record<string, string>;

	@ApiProperty()
	description: Record<string, string>;
}
