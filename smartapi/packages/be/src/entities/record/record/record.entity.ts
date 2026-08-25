import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { RecordStatus } from "./record-status.entity";
import { RecordType } from "./record-type.entity";
import { RecordCollaborator } from "./record-collaborator.entity";
import { RecordContent } from "./record-content.entity";
import { OutgoingInstance } from "../workflow/outgoing-instance.entity";
import {
	ENonSmartOfficeRecordStatus,
	ERecordStatus,
	RecordStatusLabel,
} from "../../../utils/enums/statuses/record-status.enum";
import {
	EPReferredLanguage,
	ERecordCC,
	ERecordInitiation,
	ERecordInitiatorRole,
	ERecordType,
} from "../../../utils/enums/statuses/record-type.enum";
import {
	ERecordWorkflowKind,
	ERequestFormType,
} from "../../../utils/enums/statuses/request-form.enum";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { RecordDmsLink } from "./record-dms-link.entity";
import { WorkflowDefinition } from "../workflow/workflow-definition.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import {
	TRecordTemplateType,
	TSignatureWithName,
} from "../../../utils/types/iam/record.type";
import { RecordBox } from "../workflow/record-box.entity";
import { OutgoingHistory } from "../workflow/outgoing-history.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { RecordReceivingUnit } from "./record-receiving-unit.entity";
import { IncomingInstance } from "../workflow/incoming-instance.entity";
import { User } from "../../iam/user/user.entity";
import { TRecordMetadata } from "../../../utils/types/record/record-metadata.type";
import { formatEthiopianDateAmharic } from "../../../utils/date-convertor";
import { Position } from "../../iam/organization-structure/position.entity";
import { RecordViewer } from "./record-viewer.entity";
import { RecordPrefix } from "./record-prefix.entity";
import { Logger } from "@nestjs/common";
import { RecordCollaboratorComments } from "./record-collaborator-comments.entity";
import { RecordReply } from "./record-reply.entity";
import { ERecordSenderInformationScope } from "../../../utils/enums/iam/record-sender-information-scope.enum";
import { TRecordSenderInformationTemplate } from "../../../utils/types/iam/record.type";
import { TemplateConfigSnapshotPayload } from "../template/template_config_snapshot.entity";
const schema = "record";
@Entity({
	schema,
	name: "records",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Record extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ name: "reference_number", nullable: true })
	referenceNumber: string;

	@Column({
		name: "is_custom_reference_number",
		default: false,
		nullable: true,
	})
	isCustomReferenceNumber: boolean;

	@Column({
		name: "is_final_look_generated",
		type: "boolean",
		nullable: true,
		default: false,
	})
	isFinalLookGenerated: boolean;

	/** Sparse layout delta keyed by template setting code (layout-config, page-margin only). */
	@Column({ name: "layout_overrides", type: "jsonb", nullable: true })
	layoutOverrides?: { [key: string]: unknown } | null;

	/** Frozen effective template settings used at final PDF generation. */
	@Column({ name: "layout_snapshot", type: "jsonb", nullable: true })
	layoutSnapshot?: TemplateConfigSnapshotPayload | null;

	@Column({ name: "letter_number", nullable: true })
	letterNumber?: string;

	@Column({ type: "jsonb", nullable: true })
	metadata?: TRecordMetadata;

	@Column({ name: "preferred_language", nullable: true, type: "varchar" })
	preferredLanguage: EPReferredLanguage;

	@Column({ type: "timestamptz", nullable: true, name: "submitted_date" })
	submittedDate: Date;

	@Column({ type: "text", nullable: true, name: "amharic_submitted_date" })
	amharicSubmittedDate: string;

	@Column({ type: "timestamptz", nullable: true, name: "approved_date" })
	approvedDate: Date;

	@Column({ type: "text", nullable: true, name: "amharic_approved_date" })
	amharicApprovedDate: string;

	@Column({ type: "timestamptz", nullable: true, name: "dispatched_date" })
	dispatchedDate: Date;

	@Column({ type: "text", nullable: true, name: "amharic_dispatched_date" })
	amharicDispatchedDate: string;

	@Column({ type: "text", nullable: true, name: "amharic_created_at" })
	amharicCreatedAt: string;

	@Column({ type: "boolean", default: false, name: "is_secured" })
	isSecured: boolean;

	@Column({ type: "boolean", default: false, name: "is_locked" })
	isLocked: boolean;

	@Column({ type: "boolean", default: false, name: "skip_one_level" })
	skipOneLevel: boolean;

	@Column({ type: "boolean", default: false, name: "is_urgent" })
	isUrgent: boolean;

	@Column({ type: "boolean", default: false, name: "is_delegation" })
	isDelegation: boolean;

	@Column({
		type: "varchar",
		name: "workflow_kind",
		default: ERecordWorkflowKind.STANDARD,
	})
	workflowKind: ERecordWorkflowKind;

	@Column({
		type: "varchar",
		name: "request_type_key",
		nullable: true,
	})
	requestTypeKey?: ERequestFormType | null;

	@Column({
		type: "uuid",
		name: "workflow_definition_id",
		nullable: true,
	})
	workflowDefinitionId?: string | null;

	@ManyToOne(() => WorkflowDefinition, { nullable: true, onDelete: "SET NULL" })
	@JoinColumn({ name: "workflow_definition_id" })
	workflowDefinition?: WorkflowDefinition;

	/** Unit global template when submitter customized the route for this record. */
	@Column({
		type: "uuid",
		name: "base_workflow_definition_id",
		nullable: true,
	})
	baseWorkflowDefinitionId?: string | null;

	@ManyToOne(() => WorkflowDefinition, { nullable: true, onDelete: "SET NULL" })
	@JoinColumn({ name: "base_workflow_definition_id" })
	baseWorkflowDefinition?: WorkflowDefinition;

	@OneToMany(
		() => RecordDmsLink,
		(link) => link.record,
		{ cascade: true },
	)
	dmsLinks?: RecordDmsLink[];

	/** Set when a client attachment-only workflow completes with handoff_to_summary. */
	@Column({
		name: "request_form_handoff_at",
		type: "timestamptz",
		nullable: true,
	})
	requestFormHandoffAt?: Date | null;

	/** Letter-with-forms: preparer's chosen budget filler; checker may override. */
	@Column({
		type: "uuid",
		name: "request_form_budget_filler_position_id",
		nullable: true,
	})
	requestFormBudgetFillerPositionId?: string | null;

	/** Letter-with-forms: position that owns the letter — send-back / resubmit target. */
	@Column({
		type: "uuid",
		name: "request_form_memo_preparer_position_id",
		nullable: true,
	})
	requestFormMemoPreparerPositionId?: string | null;

	/** Letter-with-forms: attached-form preparers to notify on checker send-back. */
	@Column({
		type: "jsonb",
		name: "request_form_contributor_position_ids",
		nullable: true,
	})
	requestFormContributorPositionIds?: string[] | null;

	/** System-created anchor for attachment-only workflows — no user-facing letter. */
	@Column({
		name: "is_request_form_attachment_shell",
		type: "boolean",
		default: false,
	})
	isRequestFormAttachmentShell: boolean;

	@Column({ type: "boolean", default: false, name: "is_migrated" })
	isMigrated?: boolean;

	@Column({
		type: "varchar",
		default: ERecordInitiatorRole.POSITION,
		name: "initiated_as",
	})
	initiatedAs: ERecordInitiatorRole;

	@ManyToOne(
		() => Position,
		(p) => p.recordReceiverPositions,
	)
	@JoinColumn({ name: "initiator_position_id" })
	initiatorPosition?: Position;

	@Column({ name: "initiator_position_id", type: "uuid", nullable: true })
	initiatorPositionId: string;

	@Column({ type: "timestamptz", nullable: true, name: "migrated_at" })
	migratedAt?: Date;

	@Column({ type: "boolean", nullable: true, name: "with_own_stamp" })
	withOwnStamp?: boolean;

	@Column({ type: "int", nullable: true, name: "sharepoint_id" })
	sharepointId: string;

	@OneToMany(
		() => RecordReceivingUnit,
		(recordContent) => recordContent.record,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	receivingUnits?: RecordReceivingUnit[];

	@OneToMany(
		() => RecordContent,
		(recordContent) => recordContent.record,
		{
			cascade: true,
		},
	)
	content?: RecordContent[];

	@Column({
		type: "string",
		name: "status",
		default: RecordStatusLabel[ERecordStatus.DRAFT],
	})
	statusKey: (typeof RecordStatusLabel)[ERecordStatus];

	@Column({
		type: "varchar",
		name: "non_smart_office_record_status",
		default: ENonSmartOfficeRecordStatus.NOT_ASSIGNED,
	})
	nonSmartOfficeRecordStatus: ENonSmartOfficeRecordStatus;

	@OneToMany(
		() => RecordViewer,
		(user) => user.record,
		{ cascade: true },
	)
	recordViewers?: RecordViewer[];

	@ManyToOne(
		() => RecordStatus,
		(recordStatus) => recordStatus.records,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "status" })
	status: RecordStatus;

	@Column({ type: "varchar", default: ERecordInitiation.SELF })
	initiationType: ERecordInitiation;

	@Column({ type: "boolean", default: false })
	isWithTeamSignature: boolean;

	@Column({ type: "boolean", nullable: true })
	isUploadCompleted: boolean;

	@Column({ name: "initiator_id", type: "uuid", nullable: true })
	initiatorId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employee) => employee.records,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "initiator_id" })
	initiator: EmployeePosition;

	@Column({ name: "delegate_initiator_id", type: "uuid", nullable: true })
	delegateInitiatorId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employee) => employee.delegateRecords,
		{
			nullable: true,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "delegate_initiator_id" })
	delegateInitiator?: EmployeePosition;

	@Column({ name: "user_id", type: "uuid", nullable: true })
	userId: string;

	@OneToMany(
		() => Record,
		(ep) => ep.inReplyTo,
	)
	replies?: Record[];

	@OneToMany(
		() => EmployeePosition,
		(ep) => ep.delegationLetter,
	)
	employeePositionDelegationLetters?: EmployeePosition[];

	@ManyToOne(
		() => Record,
		(ep) => ep.replies,
	)
	@JoinColumn({ name: "in_reply_to_id" })
	inReplyTo?: Record;

	@Column({ name: "in_reply_to_id", type: "uuid", nullable: true })
	inReplyToId: string;

	@ManyToOne(
		() => IncomingInstance,
		(incomingInstance) => incomingInstance.replyRecords,
	)
	@JoinColumn({ name: "in_reply_to_incoming_instance_id" })
	inReplyToIncomingInstance?: IncomingInstance;

	@Column({
		name: "in_reply_to_incoming_instance_id",
		type: "uuid",
		nullable: true,
	})
	inReplyToIncomingInstanceId: string;

	@ManyToOne(
		() => User,
		(user) => user.records,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@Column({ name: "record_type" })
	recordTypeKey: ERecordType;

	@ManyToOne(
		() => RecordType,
		(recordType) => recordType.records,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({
		name: "record_type",
		referencedColumnName: "key",
		foreignKeyConstraintName: "fk_record_type",
	})
	recordType: RecordType;

	@OneToMany(
		() => RecordCollaborator,
		(recordCollaborator) => recordCollaborator.record,
		{
			cascade: true,
		},
	)
	collaborators: RecordCollaborator[];

	@OneToMany(
		() => RecordCollaboratorComments,
		(comments) => comments.record,
		{
			cascade: true,
		},
	)
	collaboratorComments: RecordCollaboratorComments[];

	@OneToMany(
		() => RecordReply,
		(reply) => reply.record,
	)
	recordReplies?: RecordReply[];

	@Column({
		type: "uuid",
		name: "unit_id",
		nullable: true,
	})
	unitId?: string;

	@ManyToOne(
		() => Unit,
		(u) => u.records,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({
		type: "uuid",
		name: "record_prefix_id",
		nullable: true,
	})
	recordPrefixId?: string;

	@ManyToOne(
		() => RecordPrefix,
		(u) => u.records,
		{
			nullable: true,
		},
	)
	@JoinColumn({ name: "record_prefix_id" })
	recordPrefix?: RecordPrefix;

	@OneToMany(
		() => OutgoingInstance,
		(OutgoingInstance) => OutgoingInstance.record,
		{
			cascade: true,
		},
	)
	outgoingInstances?: OutgoingInstance[];

	@OneToMany(
		() => IncomingInstance,
		(IncomingInstance) => IncomingInstance.record,
		{
			cascade: true,
		},
	)
	incomingInstances?: IncomingInstance[];

	@OneToMany(
		() => RecordBox,
		(mb) => mb.record,
		{
			cascade: true,
		},
	)
	recordBoxes?: RecordBox[];

	@OneToMany(
		() => OutgoingHistory,
		(oh) => oh.record,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	outgoingHistories: OutgoingHistory[];

	@Column({ name: "letter_name", type: "text", nullable: true })
	letterName: string;

	static async toPdfTemplate(record: Record): Promise<TRecordTemplateType> {
		console.log(`Converting record to PDF template: ${record.id}`);

		const mappedReceivers = [];

		if (record.recordTypeKey === ERecordType.EXTERNAL) {
			mappedReceivers.push(
				...record.receivingUnits.map(
					(receiver) => receiver.unit?.name?.[record.preferredLanguage],
				),
			);
		}

		if (
			record?.content?.find((c) => c.isCurrent)?.nonSmartOfficeReceivers?.length
		) {
			mappedReceivers.push(
				...record.content.find((c) => c.isCurrent).nonSmartOfficeReceivers,
			);
		}

		mappedReceivers.push(
			...(record.content
				?.find((c) => c.isCurrent)
				?.receiverPositions?.sort((a, b) => a.order - b.order)
				?.map(
					(receiver) => receiver.position?.name?.[record.preferredLanguage],
				) ?? []),
		);

		mappedReceivers.push(
			...(record.content
				?.find((c) => c.isCurrent)
				?.receiverEmployees?.sort((a, b) => a.order - b.order)
				?.map(
					(receiver) =>
						receiver.employeePosition?.employee?.user?.name?.[
							record.preferredLanguage
						],
				) ?? []),
		);

		const externalCCs = record.content
			?.find((c) => c.isCurrent)
			?.ccs.filter((c) => c.type === ERecordCC.EXTERNAL)
			.map(
				(c) =>
					c.employeePosition?.employee?.name?.[record.preferredLanguage] ??
					c.position?.name?.[record.preferredLanguage] ??
					c.unit?.name?.[record.preferredLanguage],
			);

		if (
			record?.content?.find((c) => c.isCurrent)
				?.nonSmartOfficeReceiverEmployeeCCs?.length
		) {
			externalCCs.push(
				...record.content.find((c) => c.isCurrent)
					.nonSmartOfficeReceiverEmployeeCCs,
			);
		}

		if (
			record?.content?.find((c) => c.isCurrent)?.nonSmartOfficeReceiverCCs
				?.length
		) {
			externalCCs.push(
				...record.content.find((c) => c.isCurrent).nonSmartOfficeReceiverCCs,
			);
		}

		// const signatureMap = record.content?.[0]?.signatures.reduce(
		// 	(acc, signature) => {
		// 		acc[
		// 			signature.signature?.employee?.user?.name[record.preferredLanguage]
		// 		] = signature.signature.fileInfo;
		// 		return acc;
		// 	},
		// 	{},
		// );

		const canRecordDateHaveTime =
			record?.unit?.configuration?.canRecordDateHaveTime ?? true;

		const dateOptions = {
			year: "numeric" as const,
			month: "long" as const,
			day: "numeric" as const,
			...(canRecordDateHaveTime && {
				hour: "2-digit" as const,
				minute: "2-digit" as const,
			}),
			timeZone: "Africa/Addis_Ababa",
		};

		const formatLetterDate = async (source: Date): Promise<string> => {
			if (record.preferredLanguage === "am") {
				return formatEthiopianDateAmharic(
					source.getTime(),
					!canRecordDateHaveTime,
				);
			}
			return source.toLocaleDateString(record.preferredLanguage, dateOptions);
		};

		// Prefer lifecycle timestamps; fall back to content.date (e.g. set at
		// checker letter-sign for request-form PDFs before dispatch).
		const dateSource =
			record?.dispatchedDate ??
			record?.approvedDate ??
			record?.submittedDate ??
			null;
		const currentContentForDate = record.content?.find((c) => c.isCurrent);
		const date = dateSource
			? await formatLetterDate(dateSource)
			: (currentContentForDate?.date?.trim() ?? "");

		const tags =
			record.content?.[0]?.recordTagRecords?.map((rt) => rt.recordTag?.key) ??
			[];

		const receivers: {
			name: string;
			prefix?: string;
			suffix?: string;
			order?: number;
			groupOrder?: number;
		}[] = [
			...(record?.content?.[0]?.receiverPositions
				?.sort((a, b) => a.order - b.order)
				.map((r, i) => {
					return {
						name: r.position?.name?.[record.preferredLanguage],
						// prefix: record.content?.[0]?.prefix,
						suffix: record.content?.[0]?.suffix,
						order: i,
					};
				}) ?? []),
			...(record?.content?.[0]?.receiverEmployees
				?.sort((a, b) => a.order - b.order)
				.map((r, i) => {
					return {
						name: r.employeePosition?.employee?.user?.name?.[
							record.preferredLanguage
						],
						// prefix: record.content?.[0]?.prefix,
						suffix: record.content?.[0]?.suffix,
						order: i,
					};
				}) ?? []),
			...(record.recordTypeKey === ERecordType.EXTERNAL
				? (record?.receivingUnits?.map((r) => {
						return {
							prefix: r.prefix,
							suffix: r.suffix,
							name: r.unit?.name?.[record.preferredLanguage],
							order: r.order,
							groupOrder: r.groupOrder,
						};
					}) ?? [])
				: []),
			...(record?.content?.[0]?.nonSmartReceivers
				?.filter((r) => !(r.isCc || r.isForYourReference))
				.map((r) => {
					return {
						prefix: r.prefix,
						suffix: r.suffix,
						name: r.name,
						order: r.order,
						groupOrder: r.groupOrder,
					};
				}) ?? []),
			...(record.content?.[0]?.nonSmartOfficeReceivers?.map((r, i) => {
				return {
					prefix: record.content?.[0].suffix || "",
					suffix: record.content?.[0].prefix || "",
					name: r,
					order: i,
				};
			}) ?? []),
		];

		const ccReceivers: {
			name: string;
			prefix?: string;
			suffix?: string;
			order?: number;
			groupOrder?: number;
			sourceType: "unit" | "position" | "employee" | "other";
		}[] = [
			...(record?.content?.[0]?.nonSmartReceivers
				?.filter((r) => r.isCc)
				.map((r) => {
					return {
						suffix: r.suffix,
						prefix: r.prefix,
						name: r.name,
						order: r.order,
						groupOrder: r.groupOrder,
						sourceType: "other" as const,
					};
				}) ?? []),
			...(record?.content?.[0]?.ccs
				?.filter((c) => !c.isForYourReference)
				.map((r) => {
					return {
						prefix: r.prefix,
						suffix: r.suffix,
						name:
							r.employeePosition?.employee?.name?.[record.preferredLanguage] ??
							r.position?.name?.[record.preferredLanguage] ??
							r.unit?.name?.[record.preferredLanguage],
						order: r.order,
						groupOrder: r.groupOrder,
						sourceType: r.employeePosition
							? ("employee" as const)
							: r.position
								? ("position" as const)
								: r.unit
									? ("unit" as const)
									: ("other" as const),
					};
				}) ?? []),
			...(record.content?.[0]?.nonSmartOfficeReceiverCCs?.map((r, i) => {
				return {
					prefix: record.content?.[0].suffix || "",
					suffix: record.content?.[0].prefix || "",
					name: r,
					order: i,
					sourceType: "other" as const,
				};
			}) ?? []),
			...(record.content?.[0]?.nonSmartOfficeReceiverEmployeeCCs?.map(
				(r, i) => {
					return {
						prefix: record.content?.[0].suffix || "",
						suffix: record.content?.[0].prefix || "",
						name: r,
						order: i,
						sourceType: "other" as const,
					};
				},
			) ?? []),
		];

		const forYourReferenceReceivers: {
			name: string;
			prefix?: string;
			suffix?: string;
			order?: number;
			groupOrder?: number;
			sourceType: "unit" | "position" | "employee" | "other";
		}[] = [
			...(record?.content?.[0]?.nonSmartReceivers
				?.filter((r) => r.isForYourReference)
				.map((r) => ({
					suffix: r.suffix,
					prefix: r.prefix,
					name: r.name,
					order: r.order,
					groupOrder: r.groupOrder,
					sourceType: "other" as const,
				})) ?? []),
			...(record?.content?.[0]?.ccs
				?.filter((c) => c.isForYourReference && c.type === ERecordCC.EXTERNAL)
				.map((r) => ({
					prefix: r.prefix,
					suffix: r.suffix,
					name:
						r.employeePosition?.employee?.name?.[record.preferredLanguage] ??
						r.position?.name?.[record.preferredLanguage] ??
						r.unit?.name?.[record.preferredLanguage],
					order: r.order,
					groupOrder: r.groupOrder,
					sourceType: r.employeePosition
						? ("employee" as const)
						: r.position
							? ("position" as const)
							: r.unit
								? ("unit" as const)
								: ("other" as const),
				})) ?? []),
		];

		type TReceiverGroup = {
			prefix?: string;
			suffix?: string;
			items: string[];
			minGroupOrder?: number;
		};
		const groupedReceivers: TReceiverGroup[] = Object.values(
			(receivers ?? []).reduce(
				(acc, r) => {
					const prefix = r.prefix ?? "";
					const suffix = r.suffix ?? "";
					const key = `${prefix}__${suffix}`;

					if (!acc[key]) {
						acc[key] = {
							prefix: r.prefix,
							suffix: r.suffix,
							items: [],
							minGroupOrder: r.groupOrder,
						};
					} else if (
						r.groupOrder !== undefined &&
						(acc[key].minGroupOrder === undefined ||
							r.groupOrder < acc[key].minGroupOrder)
					) {
						acc[key].minGroupOrder = r.groupOrder;
					}

					acc[key].items.push(r.name);

					return acc;
				},
				{} as { [key: string]: TReceiverGroup },
			),
		).sort((a, b) => {
			const aEmpty = !a.prefix && !a.suffix;
			const bEmpty = !b.prefix && !b.suffix;

			if (aEmpty && !bEmpty) return -1;
			if (!aEmpty && bEmpty) return 1;

			const aPriority = a.minGroupOrder ?? Number.POSITIVE_INFINITY;
			const bPriority = b.minGroupOrder ?? Number.POSITIVE_INFINITY;
			return aPriority - bPriority;
		});

		const sourceTypeRank = { unit: 0, other: 1, position: 2, employee: 3 };
		const groupedCCReceivers: {
			prefix?: string;
			suffix?: string;
			items: string[];
			minGroupOrder?: number;
		}[] = Object.values(
			(ccReceivers ?? []).reduce(
				(
					acc: {
						[key: string]: {
							prefix?: string;
							suffix?: string;
							items: {
								name: string;
								sourceType: "unit" | "position" | "employee" | "other";
								order: number;
							}[];
							seen: Set<string>;
							minGroupOrder?: number;
						};
					},
					r,
				) => {
					const prefix = r.prefix ?? "";
					const suffix = r.suffix ?? "";

					const key = `${prefix}__${suffix}`;

					if (!acc[key]) {
						acc[key] = {
							prefix: r.prefix,
							suffix: r.suffix,
							items: [],
							seen: new Set<string>(),
							minGroupOrder: r.groupOrder,
						};
					} else if (
						r.groupOrder !== undefined &&
						(acc[key].minGroupOrder === undefined ||
							r.groupOrder < acc[key].minGroupOrder)
					) {
						acc[key].minGroupOrder = r.groupOrder;
					}

					if (!acc[key].seen.has(r.name)) {
						acc[key].seen.add(r.name);
						acc[key].items.push({
							name: r.name,
							sourceType: r.sourceType,
							order: r.order ?? 0,
						});
					}

					return acc;
				},
				{},
			),
		)
			.map((group: any) => ({
				prefix: group.prefix,
				suffix: group.suffix,
				items: (() => {
					const sorted = (
						group.items as {
							name: string;
							sourceType: "unit" | "position" | "employee" | "other";
							order: number;
						}[]
					).sort((a, b) => {
						const typeRankDiff =
							sourceTypeRank[a.sourceType] - sourceTypeRank[b.sourceType];
						if (typeRankDiff !== 0) return typeRankDiff;
						return a.order - b.order;
					});
					return sorted.map((i) => i.name);
				})(),
				minGroupOrder: group.minGroupOrder,
			}))
			.sort((a, b) => {
				const aEmpty = !a.prefix && !a.suffix;
				const bEmpty = !b.prefix && !b.suffix;

				if (aEmpty && !bEmpty) return -1;
				if (!aEmpty && bEmpty) return 1;

				const aPriority = a.minGroupOrder ?? Number.POSITIVE_INFINITY;
				const bPriority = b.minGroupOrder ?? Number.POSITIVE_INFINITY;
				return aPriority - bPriority;
			});

		const groupedForYourReferenceReceivers: {
			prefix?: string;
			suffix?: string;
			items: string[];
			minGroupOrder?: number;
		}[] = Object.values(
			(forYourReferenceReceivers ?? []).reduce(
				(
					acc: {
						[key: string]: {
							prefix?: string;
							suffix?: string;
							items: {
								name: string;
								sourceType: "unit" | "position" | "employee" | "other";
								order: number;
							}[];
							seen: Set<string>;
							minGroupOrder?: number;
						};
					},
					r,
				) => {
					const prefix = r.prefix ?? "";
					const suffix = r.suffix ?? "";
					const key = `${r.groupOrder ?? "null"}__${prefix}__${suffix}`;

					if (!acc[key]) {
						acc[key] = {
							prefix: r.prefix,
							suffix: r.suffix,
							items: [],
							seen: new Set<string>(),
							minGroupOrder: r.groupOrder,
						};
					}

					if (!acc[key].seen.has(r.name)) {
						acc[key].seen.add(r.name);
						acc[key].items.push({
							name: r.name,
							sourceType: r.sourceType,
							order: r.order ?? 0,
						});
					}

					return acc;
				},
				{},
			),
		)
			.map((group: any) => ({
				prefix: group.prefix,
				suffix: group.suffix,
				items: (() => {
					const sorted = (
						group.items as {
							name: string;
							sourceType: "unit" | "position" | "employee" | "other";
							order: number;
						}[]
					).sort((a, b) => {
						const typeRankDiff =
							sourceTypeRank[a.sourceType] - sourceTypeRank[b.sourceType];
						if (typeRankDiff !== 0) return typeRankDiff;
						return a.order - b.order;
					});
					return sorted.map((i) => i.name);
				})(),
				minGroupOrder: group.minGroupOrder,
			}))
			.sort((a, b) => {
				const aEmpty = !a.prefix && !a.suffix;
				const bEmpty = !b.prefix && !b.suffix;

				if (aEmpty && !bEmpty) return -1;
				if (!aEmpty && bEmpty) return 1;

				const aPriority = a.minGroupOrder ?? Number.POSITIVE_INFINITY;
				const bPriority = b.minGroupOrder ?? Number.POSITIVE_INFINITY;
				return aPriority - bPriority;
			});

		const isDraftOrCollaboration = [
			RecordStatusLabel[ERecordStatus.DRAFT],
			RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE],
			RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
		].includes(record.statusKey);

		const currentContent = record.content?.find((c) => c.isCurrent);
		const currentVersion = currentContent?.version;

		const allSignatures = (currentContent?.signatures ?? []).filter(
			(f) => f.version === currentVersion,
		);

		// The main initiator/approver signature (recordCollaboratorId == null)
		const mainSignature = allSignatures.find(
			(f) => f.recordCollaboratorId == null,
		);

		// The collaborator signatures (recordCollaboratorId != null)
		const collaboratorSigs = allSignatures.filter(
			(f) => f.recordCollaboratorId != null,
		);

		let signatureWithNames: TSignatureWithName[] = [];

		if (record.isWithTeamSignature) {
			const mappedCollaboratorSigs = collaboratorSigs.map((s) => ({
				fileInfo: s.signature.fileInfo,
				name: s.signature.employee?.name?.[record.preferredLanguage] ?? "",
			}));
			const mappedMainSignature = mainSignature
				? [
						{
							fileInfo: mainSignature.signature.fileInfo,
							name:
								mainSignature.signature.employee?.name?.[
									record.preferredLanguage
								] ?? "",
						},
					]
				: [];
			signatureWithNames = [...mappedCollaboratorSigs, ...mappedMainSignature];
		} else if (!isDraftOrCollaboration && mainSignature) {
			signatureWithNames = [
				{
					fileInfo: mainSignature.signature.fileInfo,
					name:
						mainSignature.signature.employee?.name?.[
							record.preferredLanguage
						] ?? "",
				},
			];
		}

		const unitConfig = record.unit?.configuration;
		const prefLang = record.preferredLanguage ?? "am";

		let senderInformation: TRecordSenderInformationTemplate | undefined;
		const scopeCandidate = unitConfig?.recordSenderInformationScope;
		const senderScopeOk =
			scopeCandidate &&
			(Object.values(ERecordSenderInformationScope) as string[]).includes(
				scopeCandidate,
			);

		if (
			record.recordTypeKey === ERecordType.INTERNAL_MEMO &&
			unitConfig?.canInternalMemosHaveSenderInformation &&
			senderScopeOk
		) {
			const internalSuffixLabel =
				unitConfig.internalSuffix?.[prefLang] ??
				unitConfig.internalSuffix?.am ??
				"";

			const contentSuffixRaw = record.content?.[0]?.suffix;
			const contentPrefixRaw = record.content?.[0]?.prefix;

			const senderOrgAbbreviation =
				contentSuffixRaw.length > 0
					? contentSuffixRaw
					: contentPrefixRaw.length > 0
						? contentPrefixRaw
						: internalSuffixLabel;

			const primarySignature =
				!isDraftOrCollaboration && mainSignature
					? {
							fileInfo: mainSignature.signature.fileInfo,
							name:
								mainSignature.signature.employee?.name?.[
									record.preferredLanguage
								] ?? "",
						}
					: undefined;

			const currentStamps = (currentContent?.stamps ?? []).filter(
				(f) => f?.version === currentVersion,
			);
			const lastStamp =
				currentStamps.length > 0
					? currentStamps[currentStamps.length - 1]
					: undefined;

			senderInformation = {
				scope: scopeCandidate as ERecordSenderInformationScope,
				name: record.isWithTeamSignature ? "" : (primarySignature?.name ?? ""),
				suffix: senderOrgAbbreviation,
				signatureFileInfo: primarySignature?.fileInfo,
				stampFileInfo: lastStamp?.stamp?.fileInfo,
			};

			if (!record.isWithTeamSignature) {
				signatureWithNames = [];
			}
		}

		const resp = {
			isWithTeamSignature: record.isWithTeamSignature,
			collaborators: record.collaborators?.map(
				(collaborator) => collaborator.user.name,
			),
			unitId: record.unitId,
			canRecordHaveCollaboratorsName:
				(record.unit?.configuration?.canRecordHaveCollaboratorsName ?? false) &&
				record.initiationType === ERecordInitiation.TEAM,
			canRecordDateLabelHasLocalization:
				record.unit?.configuration?.canRecordDateLabelHasLocalization ?? false,
			signatureWithNames,
			preferredLanguage: record.preferredLanguage,
			isUrgent: record.isUrgent,
			groupedReceivers: groupedReceivers
				.map((gr) => ({
					...gr,
					items: gr.items.filter(Boolean),
				}))
				.filter((gr) => gr.items.length > 0),
			groupedCCReceivers: groupedCCReceivers
				.map((gr) => ({
					...gr,
					items: gr.items.filter(Boolean),
				}))
				.filter((gr) => gr.items.length > 0),
			groupedForYourReferenceReceivers: groupedForYourReferenceReceivers
				.map((gr) => ({
					...gr,
					items: gr.items.filter(Boolean),
				}))
				.filter((gr) => gr.items.length > 0),
			content: {
				isWithDelegateSignature: record.content?.[0]?.signatures?.some(
					(signature) => signature.isDelegate,
				),
				delegatorName: record?.content?.[0]?.signatures?.find(
					(s) => s.isDelegate,
				)?.delegator?.employee?.name?.[record.preferredLanguage],
				body: record.content?.[0]?.body,
				date: date,
				internalCC: [],
				// internalCC: record.content?.[0]?.ccs
				// 	.filter((c) => c.type === ERecordCC.INTERNAL && !c.isForYourReference)
				// 	.sort((a, b) => a.position?.rank - b.position?.rank)
				// 	.map(
				// 		(c) =>
				// 			c.employeePosition?.employee?.name?.[record.preferredLanguage] ??
				// 			c.position?.name?.[record.preferredLanguage] ??
				// 			c.unit?.name?.[record.preferredLanguage],
				// 	),
				forYourReferenceCC: record.content?.[0]?.ccs
					.filter((c) => c.type === ERecordCC.INTERNAL && c.isForYourReference)
					.sort((a, b) => a.position?.rank - b.position?.rank)
					.map(
						(c) =>
							c.employeePosition?.employee?.name?.[record.preferredLanguage] ??
							c.position?.name?.[record.preferredLanguage] ??
							c.unit?.name?.[record.preferredLanguage],
					)
					.reverse(),
				externalCC: [],
				// externalCC: externalCCs,
				prefixCC: record.content?.[0]?.prefixCC,
				suffixCC: record.content?.[0]?.suffixCC,
				from:
					record.initiationType === ERecordInitiation.SELF
						? [record.initiator?.employee?.name?.[record.preferredLanguage]]
						: record.collaborators.map(
								(collaborator) =>
									collaborator.user.name?.[record.preferredLanguage],
							),
				subject: record.content?.[0]?.subject,
				sincerelyText: record.content?.[0]?.sincerelyText,
				to: mappedReceivers,
				prefix: record.content?.[0]?.prefix,
				suffix: record.content?.[0]?.suffix,
				seal: record.content?.[0]?.seal?.fileInfo,
				attachmentSeal: record.content?.[0]?.attachmentSeal?.fileInfo,
				signatures: record.content
					?.find((c) => c.isCurrent)
					?.signatures?.filter(
						(f) =>
							f.version === record.content.find((c) => c.isCurrent).version &&
							(record.isWithTeamSignature || f.recordCollaboratorId == null),
					)
					// should be sorted as the initiator signature should be the first to be rendered
					?.sort((b, a) => {
						if (record.recordTypeKey === ERecordType.BANK)
							return a.createdAt?.getTime() - b.createdAt?.getTime();
						else return b.createdAt?.getTime() - a.createdAt?.getTime();
					})
					.map((acc) => acc.signature.fileInfo),
				stamps: record.content
					?.find((c) => c.isCurrent)
					?.stamps // should be sorted as the initiator signature should be the first to be rendered
					?.sort((b, a) => a.createdAt?.getTime() - b.createdAt?.getTime())
					?.filter(
						(f) =>
							f?.version === record.content.find((c) => c.isCurrent).version,
					)
					.map((acc) => acc.stamp.fileInfo),
				attachments: record.content
					?.find((c) => c.isCurrent)
					?.recordAttachments?.map((acc) => ({
						fileInfo: acc.fileInfo,
						id: acc.id,
					})),
				recordTags: tags,
			},
			collaboratorSignatures: record.collaborators
				.map((c) => ({
					fileInfo: c.recordSignature?.signature?.fileInfo,
					name: c.user?.name?.[record.preferredLanguage ?? "am"] ?? "",
				}))
				.filter((s) => !!s.fileInfo),
			referenceNumber: record?.referenceNumber,
			header: record.content?.[0]?.header?.fileInfo,
			footer: record.content?.[0]?.footer?.fileInfo,
			seal: record.content?.[0]?.seal?.fileInfo,
			attachmentSeal: record.content?.[0]?.attachmentSeal?.fileInfo,
			recordType: record.recordTypeKey,
			stamps: record.content?.[0]?.stamps?.map((acc) => acc.stamp.fileInfo),
			senderInformation,
			layoutOverrides: record.layoutOverrides ?? null,
			layoutSnapshot: record.layoutSnapshot ?? null,
			unit: {
				id: record.unitId,
				attachSignatureOnAttachment:
					record.unit?.configuration?.attachSignatureOnAttachment ?? false,
			},
		};

		return resp;
	}
}
