import { Entity, PrimaryColumn, Column, OneToMany } from "typeorm";
import { Record as R } from "./record.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "../../../utils/enums/statuses/record-status.enum";

const schema = "record";
@Entity({
	schema,
	name: "record_statuses",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordStatus extends Audit {
	@Column("int")
	status: ERecordStatus;

	@PrimaryColumn({ type: "varchar" })
	key: (typeof RecordStatusLabel)[ERecordStatus];

	@Column({ type: "jsonb" })
	name: Record<string, string>;

	@Column({ type: "jsonb", nullable: true })
	description: Record<string, string>;

	@OneToMany(
		() => R,
		(record) => record.status,
	)
	records: R[];
}
