import { ApiProperty } from "@nestjs/swagger";

export class AuditResponseDto {
	@ApiProperty({ type: String, format: "date-time" })
	createdAt: Date;

	@ApiProperty({ type: String, format: "date-time", nullable: true })
	updatedAt?: Date;
}

export class TenantAuditResponseDto extends AuditResponseDto {
	@ApiProperty({ type: String, format: "uuid" })
	tenantId: string;
}

export class EthiopianDateAuditResponseDto extends TenantAuditResponseDto {
	@ApiProperty({
		type: String,
		nullable: true,
		description: "Created date in Ethiopian calendar (Amharic)",
	})
	amharicCreatedAt?: string;

	@ApiProperty({
		type: String,
		nullable: true,
		description: "Updated date in Ethiopian calendar (Amharic)",
	})
	amharicUpdatedAt?: string;
}

export class UserAuditResponseDto extends EthiopianDateAuditResponseDto {
	@ApiProperty({ type: String, format: "uuid" })
	createdById: string;

	@ApiProperty({ type: String, format: "uuid", nullable: true })
	updatedById?: string;
}
