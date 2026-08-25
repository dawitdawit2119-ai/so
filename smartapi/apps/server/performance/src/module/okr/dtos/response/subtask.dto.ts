import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SubtaskResponseDto {
	@ApiProperty({ type: String, format: "date-time" })
	createdAt: Date;

	@ApiProperty({ type: String, format: "date-time", nullable: true })
	updatedAt?: Date;

	@ApiProperty({ type: String, nullable: true })
	amharicCreatedAt?: string;

	@ApiProperty({ type: String, nullable: true })
	amharicUpdatedAt?: string;

	@ApiProperty({ type: String, format: "uuid", nullable: true })
	createdById?: string;

	@ApiProperty({ type: String, format: "uuid", nullable: true })
	updatedById?: string;

	@ApiProperty()
	id: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty({ nullable: true })
	month?: number | null;

	@ApiProperty()
	name: string;

	@ApiPropertyOptional()
	description?: string;

	@ApiPropertyOptional({
		description: "Optional weight assigned to this subtask.",
	})
	weight?: number | null;
}

export class SubtaskMonthGroupResponseDto {
	@ApiProperty({ nullable: true })
	month: number | null;

	@ApiProperty({
		type: () => SubtaskResponseDto,
		isArray: true,
	})
	subTasks: SubtaskResponseDto[];
}
