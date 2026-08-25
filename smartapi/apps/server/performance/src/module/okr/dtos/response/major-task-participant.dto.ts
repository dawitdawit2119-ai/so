import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

class MajorTaskParticipantPositionDto {
	@ApiProperty({ format: "uuid" })
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;
}

export class MajorTaskParticipantResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	majorTaskId: string;

	@ApiProperty()
	positionId: string;

	@ApiProperty({ type: MajorTaskParticipantPositionDto })
	position?: MajorTaskParticipantPositionDto;
}
