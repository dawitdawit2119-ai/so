import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsString } from "class-validator";
import { IsUUID } from "class-validator";
import { Type } from "class-transformer";

export class AssignFirstForSecondDTO {
	@ApiProperty()
	@IsString()
	secondId!: string;

	@ApiProperty()
	@IsString({ each: true })
	@IsArray()
	firstIds!: string[];
}

export class AssignSecondForFirstDTO {
	@ApiProperty()
	@IsString()
	firstId!: string;

	@ApiProperty()
	@IsString({ each: true })
	@IsArray()
	secondIds!: string[];
}
