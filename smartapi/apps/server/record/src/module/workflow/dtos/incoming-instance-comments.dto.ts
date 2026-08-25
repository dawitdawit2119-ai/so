import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateIncomingInstanceCommentsDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	incomingInstanceId: string;

	commentorId: string;
	delegateCommenterId?: string;

	@ApiProperty({ description: "Comment text" })
	@IsNotEmpty()
	@IsString()
	comment: string;
}

export class UpdateIncomingInstanceCommentsDto {
	@ApiProperty({ description: "Comment text" })
	@IsNotEmpty()
	@IsString()
	comment: string;

	commentorId: string;
	delegateCommenterId?: string;
}
