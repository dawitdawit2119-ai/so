import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Column, Entity, PrimaryGeneratedColumn, Unique } from "typeorm";

const schema = "performance";

@Entity({
	schema,
	name: "plan_year_report",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["planYearId", "positionId", "employeePositionId"])
export class PlanYearReport extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid" })
	planYearId: string;

	@Column({ type: "uuid" })
	positionId: string;

	@Column({ type: "uuid" })
	employeePositionId: string;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;
}
