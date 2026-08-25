import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID, IsArray } from "class-validator";

export class RecordContentDto {
	@ApiProperty({ required: false })
	@IsString()
	date?: string;

	@ApiProperty()
	@IsString()
	subject: string;

	@ApiProperty({ type: [String] })
	@IsArray()
	to: string[];

	@ApiProperty({ type: [String] })
	@IsArray()
	from: string[];

	@ApiProperty()
	@IsString()
	body: string;

	@ApiProperty({ type: [String] })
	@IsArray()
	cc: string[];

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ required: false })
	@IsString()
	sincerelyText?: string;
}
