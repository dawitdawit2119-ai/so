import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";

export class ServiceResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Service ID", format: "uuid" })
	id: string;

	@ApiProperty({ description: "Unique slug" })
	slug: string;

	@ApiProperty({ description: "Unique prefix" })
	prefix: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Organization ID" })
	organizationId: string;

	@ApiProperty({ description: "Service Category ID" })
	serviceCategoryId: string;
}
