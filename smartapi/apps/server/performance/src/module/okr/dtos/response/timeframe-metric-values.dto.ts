import { ApiProperty } from "@nestjs/swagger";

export class TimeframeMetricValuesDto {
	@ApiProperty({
		description:
			"Performance ratio (0–1, capped at 1) per timeframe; YTD-scoped on coarser slots. null when not started or not applicable. Coarser values may imply into missing finer slots only.",
		nullable: true,
	})
	weekly: number | null;

	@ApiProperty({
		description: "Monthly performance ratio (0–1); null when not applicable",
		nullable: true,
	})
	monthly: number | null;

	@ApiProperty({
		description: "Quarterly performance ratio (0–1); null when not applicable",
		nullable: true,
	})
	quarterly: number | null;

	@ApiProperty({
		description: "Yearly performance ratio (0–1); null when not applicable",
		nullable: true,
	})
	yearly: number | null;
}
