import {
	Entity,
	Column,
	ManyToOne,
	JoinColumn,
	PrimaryGeneratedColumn,
	OneToMany,
	Unique,
} from "typeorm";
import { Record } from "./record.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { RecordSignature } from "./record-signature.entity";
import { RecordReceiverEmployee } from "./record-receiver-employee.entity";
import { RecordReceiverPosition } from "./record-receiver-position.entity";
import { RecordStamp } from "./record-stamp.entity";
import { Seal } from "../../iam/record-element/seal.entity";
import { OutgoingHistory } from "../workflow/outgoing-history.entity";
import { RecordCC } from "./record-cc.entity";
import { RecordAttachment } from "./record-attachment.entity";
import { RecordType } from "./record-type.entity";
import { RecordTemplate } from "./record-template.entity";
import { RecordHeader } from "../../iam/record-element/header.entity";
import { RecordFooter } from "../../iam/record-element/footer.entity";
import { RecordTagRecord } from "./record-record-tag.entity";
import { RecordNonSmartReceiver } from "./record-non-smart-receiver.entity";
import { RecordCollaboratorComments } from "./record-collaborator-comments.entity";

const schema = "record";

@Entity({
	schema: "record",
	name: "record_contents",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["recordId", "version"])
export class RecordContent extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "int", default: 1 })
	version?: number;

	@Column({ type: "text", nullable: true, name: "amharic_created_at" })
	amharicCreatedAt: string;

	@Column({ type: "boolean", default: true, name: "is_current" })
	isCurrent: boolean;

	@Column({ type: "text", nullable: true })
	date?: string;

	@Column({ type: "text" })
	subject: string;

	@Column({ type: "text", nullable: true })
	suffix?: string;

	@Column({ type: "text", nullable: true })
	prefix?: string;

	@Column({ type: "text", nullable: true })
	suffixCC?: string;

	@Column({ type: "text", nullable: true })
	prefixCC?: string;

	@Column({ type: "text", nullable: true })
	body?: string;

	@Column({ type: "uuid", name: "seal_id", nullable: true })
	sealId?: string;

	@Column({ type: "boolean", default: false, name: "is_secured" })
	isSecured: boolean;

	@Column({ type: "boolean", default: false, name: "is_urgent" })
	isUrgent: boolean;

	@Column({ type: "boolean", default: false, name: "is_for_all" })
	isForAll: boolean;

	@OneToMany(
		() => RecordCC,
		(cc) => cc.recordContent,
		{
			cascade: true,
		},
	)
	ccs?: RecordCC[];

	@Column({ type: "uuid", name: "record_id" })
	recordId?: string;

	@Column({ type: "text", nullable: true, name: "sincerely_text" })
	sincerelyText?: string;

	@Column({ name: "record_template_id", nullable: true })
	recordTemplateId?: string;

	@Column({
		type: "text",
		array: true,
		nullable: true,
		name: "non_smart_office_receivers",
	})
	nonSmartOfficeReceivers?: string[];

	@Column({
		type: "text",
		array: true,
		nullable: true,
		name: "non_smart_office_receiver_ccs",
	})
	nonSmartOfficeReceiverCCs?: string[];

	@Column({
		type: "text",
		array: true,
		nullable: true,
		name: "non_smart_office_receiver_employee_ccs",
	})
	nonSmartOfficeReceiverEmployeeCCs?: string[];

	@ManyToOne(
		() => RecordTemplate,
		(recordType) => recordType.recordContents,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_template_id" })
	recordTemplate?: RecordTemplate;

	@Column({ name: "header_id", nullable: true })
	headerId?: string;

	@ManyToOne(
		() => RecordHeader,
		(recordType) => recordType.recordContents,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "header_id" })
	header?: RecordHeader;

	@Column({ name: "footer_id", nullable: true })
	footerId?: string;

	@ManyToOne(
		() => RecordFooter,
		(recordType) => recordType.recordContents,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "footer_id" })
	footer?: RecordFooter;

	@ManyToOne(
		() => Record,
		(record) => record.content,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "record_id" })
	record?: Record;

	@ManyToOne(
		() => Seal,
		(record) => record.recordContents,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "seal_id" })
	seal?: Seal;

	@Column({ type: "uuid", name: "attachment_seal_id", nullable: true })
	attachmentSealId?: string;

	@ManyToOne(
		() => Seal,
		(record) => record.recordAttachmentSeals,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "attachment_seal_id" })
	attachmentSeal?: Seal;

	@OneToMany(
		() => RecordSignature,
		(rs) => rs.recordContent,
		{
			cascade: true,
		},
	)
	signatures?: RecordSignature[];

	@OneToMany(
		() => RecordStamp,
		(rs) => rs.recordContent,
		{
			cascade: true,
		},
	)
	stamps?: RecordStamp[];

	@OneToMany(
		() => RecordReceiverEmployee,
		(rre) => rre.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	receiverEmployees?: RecordReceiverEmployee[];

	@OneToMany(
		() => RecordTagRecord,
		(rtr) => rtr.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	recordTagRecords?: RecordTagRecord[];

	@OneToMany(
		() => RecordReceiverPosition,
		(rrp) => rrp.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	receiverPositions?: RecordReceiverPosition[];

	@OneToMany(
		() => OutgoingHistory,
		(oh) => oh.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	outgoingHistories?: OutgoingHistory[];

	@OneToMany(
		() => RecordAttachment,
		(ra) => ra.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	recordAttachments?: RecordAttachment[];

	@OneToMany(
		() => RecordNonSmartReceiver,
		(rnr) => rnr.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	nonSmartReceivers?: RecordNonSmartReceiver[];

	@OneToMany(
		() => RecordCollaboratorComments,
		(comments) => comments.recordContent,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	collaboratorComments?: RecordCollaboratorComments[];
}
