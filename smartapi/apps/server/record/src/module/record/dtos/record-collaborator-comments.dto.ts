import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateRecordCollaboratorCommentsDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;

	@ApiProperty({ description: "Comment text" })
	@IsNotEmpty()
	@IsString()
	comment: string;
}

export class UpdateRecordCollaboratorCommentsDto {
	@ApiProperty({ description: "Comment text" })
	@IsNotEmpty()
	@IsString()
	comment: string;
}
