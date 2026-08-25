import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class FeedbackResponseDto {
	@ApiProperty({ description: "Plan ID", type: String })
	id: string;

	@ApiProperty({ description: "Execution ID", type: "string", format: "uuid" })
	@IsUUID()
	executionId: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty()
	comment?: string;

	@ApiProperty({ description: "Grade" })
	grade: number;
}
