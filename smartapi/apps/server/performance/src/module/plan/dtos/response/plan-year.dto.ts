import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsUUID } from "class-validator";

export class PlanYearResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Plan ID", type: String })
	@IsUUID()
	id: string;

	@ApiProperty({ description: "Year" })
	year: number;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Organization ID", type: String })
	@IsUUID()
	organizationId: string;

	@ApiProperty({ description: "Start date", type: String, format: "date" })
	@IsDateString()
	startDate: string;

	@ApiProperty({ description: "Amharic Start date", type: String })
	@IsDateString()
	amharicStartDate: string;

	@ApiProperty({ description: "End date", type: String, format: "date" })
	@IsDateString()
	endDate: string;

	@ApiProperty({ description: "AmharicEnd date", type: String })
	@IsDateString()
	amharicEndDate: string;
}
