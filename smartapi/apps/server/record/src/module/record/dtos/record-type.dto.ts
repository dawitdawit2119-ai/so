import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class RecordTypeDto {
	@ApiProperty()
	@IsString()
	key: string;

	@ApiProperty()
	name: Record<string, string>;

	@ApiProperty()
	description: Record<string, string>;
}
