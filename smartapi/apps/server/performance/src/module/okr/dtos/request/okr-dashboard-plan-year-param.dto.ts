import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsUUID } from "class-validator";

/** Strip accidental quotes from URLs (e.g. .../uuid%22?timeframe=yearly). */
export const stripSurroundingQuotes = ({ value }: { value: unknown }) =>
	typeof value === "string"
		? value.trim().replace(/^["']+|["']+$/g, "")
		: value;

export class OkrDashboardPlanYearParamDto {
	@ApiProperty({ description: "Plan year UUID" })
	@Transform(stripSurroundingQuotes)
	@IsUUID()
	@IsNotEmpty()
	planYearId: string;
}
