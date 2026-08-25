import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

export class PlanResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Plan ID", type: String })
	id: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Calendar year" })
	calendarYear: number;

	@ApiProperty({ description: "Start date", type: String, format: "date" })
	startDate: string;

	@ApiProperty({ description: "End date", type: String, format: "date" })
	endDate: string;

	@ApiProperty({ description: "Position ID" })
	positionId: string;

	@ApiProperty({ description: "Unit ID" })
	unitId: string;
}
