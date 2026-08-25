import { Audit } from "../../../modules/typeorm/audit.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

const schema = "record";
@Entity({
	schema,
	name: "failed_migrations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class FailedMigration extends Audit {
	@PrimaryGeneratedColumn("increment")
	id: string;

	@Column({ name: "sharepoint_record_id" })
	sharePointeRecordId: string;

	@Column({
		name: "unit_key",
		default:
			"CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT_&_ADMINISTRATION_BUREAU_001",
	})
	unitKey: string;

	@Column({ name: "endpoint" })
	endpoint: string;

	@Column({ name: "exception", type: "jsonb" })
	exception: any;

	@Column({ name: "payload", type: "jsonb" })
	payload: any;

	@Column({ name: "status", type: "varchar", default: "FAILED" })
	status: string;
}
