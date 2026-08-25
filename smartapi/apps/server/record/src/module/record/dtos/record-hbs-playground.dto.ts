import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

/** Text field for multipart `playground-record-pdf` (template is uploaded as file `hbs`). */
export class RecordHbsPlaygroundDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	recordId: string;
}
