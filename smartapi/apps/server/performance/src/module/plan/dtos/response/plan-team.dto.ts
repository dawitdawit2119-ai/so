import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

export class PlanTeamResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ format: "uuid" })
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	description?: LocaleValidationDto;

	@ApiProperty({ format: "uuid" })
	teamLeaderId: string;
}
