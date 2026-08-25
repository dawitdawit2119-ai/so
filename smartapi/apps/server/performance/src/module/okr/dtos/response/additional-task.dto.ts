import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class AdditionalTaskResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: string;

	@ApiProperty()
	description: string;

	@ApiProperty()
	planYearId: string;

	@ApiProperty()
	weight: number;

	@ApiProperty({ name: "time_span" })
	timeSpan: string;
}
