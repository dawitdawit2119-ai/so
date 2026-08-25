import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateRecordCommonRemarkDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	unitId: string;

	@ApiProperty({ description: "Remark" })
	@IsNotEmpty()
	@IsString()
	remark: string;

	@ApiProperty({ description: "Description for Remark" })
	@IsNotEmpty()
	@IsString()
	@IsOptional()
	description?: string;
}

export class UpdateRecordCommonRemarkDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	unitId: string;

	@ApiProperty({ description: "Remark" })
	@IsNotEmpty()
	@IsString()
	remark: string;

	@ApiProperty({ description: "Description for Remark" })
	@IsNotEmpty()
	@IsString()
	@IsOptional()
	description?: string;
}
