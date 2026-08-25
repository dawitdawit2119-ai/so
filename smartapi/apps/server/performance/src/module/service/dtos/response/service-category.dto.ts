import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

export class ServiceCategoryResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Service Category ID", format: "uuid" })
	id: string;

	@ApiProperty({ description: "Unique slug" })
	slug: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Organization ID", format: "uuid" })
	organizationId: string;
}
