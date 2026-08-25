import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { RecordContent } from "./record-content.entity";

const schema = "record";

@Entity({
	schema: "record",
	name: "record_non_smart_receivers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordNonSmartReceiver extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "boolean", name: "is_cc", default: false })
	isCc: boolean;

	@Column({ type: "uuid", name: "record_content_id" })
	recordContentId: string;

	@Column({ type: "text", nullable: true })
	name?: string;

	@Column({ type: "integer", name: "order", nullable: true })
	order?: number;

	@Column({ type: "integer", name: "group_order", nullable: true })
	groupOrder?: number;

	@Column({ type: "text", nullable: true })
	suffix?: string;

	@Column({ type: "text", nullable: true })
	prefix?: string;

	@Column({ type: "boolean", name: "is_for_your_reference", default: false })
	isForYourReference: boolean;

	@ManyToOne(
		() => RecordContent,
		(rc) => rc.nonSmartReceivers,
		{
			nullable: false,
			onDelete: "CASCADE",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent: RecordContent;
}
