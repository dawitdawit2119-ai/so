import { EthiopianDateAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsEnum, IsUUID } from "class-validator";

export class PositionTypeConfigurationResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ description: "Plan ID", type: String })
	@IsUUID()
	id: string;

	@ApiProperty({ description: "Position Type ID", type: String })
	@IsUUID()
	positionTypeId: string;

	@ApiProperty({ description: "Organization ID", type: String })
	@IsUUID()
	organizationId: string;

	@ApiProperty({ description: "TimeFrame", enum: EPlanTimeframe })
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiProperty({ description: "Can receive record", default: true })
	@IsBoolean()
	canReceiveRecord: boolean;

	@ApiProperty({ description: "Can assign record", default: true })
	@IsBoolean()
	canAssignRecord: boolean;
}
