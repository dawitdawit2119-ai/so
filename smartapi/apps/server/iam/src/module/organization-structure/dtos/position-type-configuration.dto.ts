import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsUUID,
} from "class-validator";

export class PositionTypeConfigurationRequestDto {
	@ApiProperty({
		description: "Organization ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	organizationId: string;

	@ApiProperty({
		description: "Position Type ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	positionTypeId: string;

	@ApiProperty({ enum: EPlanTimeframe, description: "Timeframe" })
	@IsNotEmpty()
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiPropertyOptional({
		description: "Whether positions of this type can be assigned records",
		default: true,
	})
	@IsOptional()
	@IsBoolean()
	canAssignRecord?: boolean;
}
