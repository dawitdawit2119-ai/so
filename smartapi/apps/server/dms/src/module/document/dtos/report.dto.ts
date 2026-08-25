import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional, IsUUID } from "class-validator";

export class AdminDashboardReportQueryDto {
	@ApiPropertyOptional({ description: "Unit ID", format: "uuid" })
	@IsOptional()
	@IsUUID()
	unitId?: string;

	@ApiPropertyOptional({ description: "Organization ID", format: "uuid" })
	@IsOptional()
	@IsUUID()
	organizationId?: string;

	@ApiPropertyOptional({ description: "Start date (ISO 8601)" })
	@IsOptional()
	@IsDateString()
	startDate?: string;

	@ApiPropertyOptional({ description: "End date (ISO 8601)" })
	@IsOptional()
	@IsDateString()
	endDate?: string;
}

export class MyActivityReportDto {
	@ApiProperty({
		description:
			"Folders and documents at root on My (matches GET /folders/mine/sub)",
	})
	initiatedCount: number;

	@ApiProperty({
		description:
			"Favourites whose document or folder still exists and is not archived (matches GET /favorites availableCount)",
	})
	favoriteCount: number;

	@ApiProperty({
		description:
			"Archived folders and documents at root (matches GET /folders/mine/archived/sub)",
	})
	archivedCount: number;

	@ApiProperty({
		description:
			"Folders and documents shared with the user at root (matches folders/collaborations/sub)",
	})
	collaboratorCount: number;

	@ApiProperty({
		description:
			"Files and folders shared by the user (matches GET /collaborators/my-shares count)",
	})
	mySharesCount: number;
}

export class DocumentsGroupedByDateDto {
	@ApiProperty({ description: "Truncated date (day)" }) date: string;
	@ApiProperty() count: number;
}

export class DocumentsGroupedByTypeDto {
	@ApiProperty({ nullable: true }) type: string;
	@ApiProperty() count: number;
}

export class TopInitiatorDto {
	@ApiProperty({ nullable: true }) initiatorId: string;
	@ApiProperty({ nullable: true }) employeeName: string;
	@ApiProperty() count: number;
}

export class AdminDashboardReportDto {
	@ApiProperty() totalDocuments: number;

	@ApiProperty({
		type: Object,
		nullable: true,
		description: "Organization-level storage usage and limit",
	})
	organizationSizeLimit: {
		storageUsedBytes: number;
		storageLimitBytes: number;
	} | null;

	@ApiProperty({
		type: Object,
		nullable: true,
		description: "Unit-level storage usage and limit",
	})
	unitSizeLimit: { storageUsedBytes: number; storageLimitBytes: number } | null;

	@ApiProperty({ type: [DocumentsGroupedByDateDto] })
	documentsGroupedByDate: DocumentsGroupedByDateDto[];

	@ApiProperty({ type: [DocumentsGroupedByTypeDto] })
	documentsGroupedByType: DocumentsGroupedByTypeDto[];

	@ApiProperty({ type: [TopInitiatorDto] })
	topInitiators: TopInitiatorDto[];
}
