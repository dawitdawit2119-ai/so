import { ApiProperty } from "@nestjs/swagger";

export class TimeframeOverAchievedValuesDto {
	@ApiProperty({
		description:
			"Raw units above weekly target; on monthly+ rows sums weekly overs in the period; null when not over",
		nullable: true,
	})
	weekly: number | null;

	@ApiProperty({
		description:
			"Raw units above monthly target once capped YTD progress meets the target; null until target is met or when not over",
		nullable: true,
	})
	monthly: number | null;

	@ApiProperty({
		description:
			"Raw units above quarterly target once capped YTD progress meets the target; null until target is met or when not over",
		nullable: true,
	})
	quarterly: number | null;

	@ApiProperty({
		description:
			"Raw units above yearly target once capped YTD progress meets the target; null until target is met or when not over",
		nullable: true,
	})
	yearly: number | null;
}
