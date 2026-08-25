import {
	Entity,
	Column,
	ManyToOne,
	JoinColumn,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { RecordContent } from "./record-content.entity";
import { EmployeeStamp } from "../../iam/record-element/employee-stamp.entity";

const schema = "record";
@Entity({
	schema,
	name: "record_stamps",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["stampId", "recordContentId", "version"])
export class RecordStamp extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "boolean", name: "is_delegate", default: false })
	isDelegate: boolean;

	@Column({ type: "int", default: 1 })
	version: number;

	@Column({ type: "uuid", name: "stamp_id" })
	stampId: string;

	@ManyToOne(
		() => EmployeeStamp,
		(record) => record.recordStamps,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "stamp_id" })
	stamp: EmployeeStamp;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@ManyToOne(
		() => RecordContent,
		(record) => record.stamps,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;
}
