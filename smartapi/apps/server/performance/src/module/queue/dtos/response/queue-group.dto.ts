import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsUUID } from "class-validator";

export class QueueGroupResponseDto {
	@ApiProperty({ description: "Position Service ID", type: String })
	id: string;

	@ApiProperty()
	@IsNumber()
	positionInQueue: number;

	@ApiProperty({ description: "Working Day ID", type: String, format: "uuid" })
	@IsUUID()
	workingDayId: string;

	@ApiProperty({ description: "Service ID", type: String, format: "uuid" })
	@IsUUID()
	serviceId: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	customerName: LocaleValidationDto;

	@ApiProperty()
	customerPhone: string;
}
