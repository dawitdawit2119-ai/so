import {
	Column,
	Entity,
	JoinColumn,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EEscalationNotificationType } from "../../../utils/enums/iam/escalation-notification-type.enum";
import { PositionScopeToFetch } from "../../../utils/enums/iam/position-scope-to-fetch.enum";
import { ERecordSenderInformationScope } from "../../../utils/enums/iam/record-sender-information-scope.enum";
import { ENotificationChannel } from "../../../utils/enums/notification-channel.enum";
import { Unit } from "./unit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "unit_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UnitConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "boolean", default: false })
	isMultipleDelegationAllowed: boolean;

	@Column({ type: "jsonb", nullable: true })
	internalSuffix: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	internalPrefix: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	internalSuffixCC: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	internalPrefixCC: LocaleValidationDto;

	@Column({ name: "reference_number_prefix", type: "jsonb", nullable: true })
	referenceNumberPrefix?: LocaleValidationDto;

	@Column({
		name: "external_reference_number_prefix",
		type: "jsonb",
		nullable: true,
	})
	externalReferenceNumberPrefix?: LocaleValidationDto;

	@Column({
		name: "internal_memo_reference_number_prefix",
		type: "jsonb",
		nullable: true,
	})
	internalMemoReferenceNumberPrefix?: LocaleValidationDto;

	@Column({ name: "internal_memo_has_reference_number", default: false })
	internalMemoHasReferenceNumber: boolean;

	@Column({ name: "escalation_hour", nullable: true })
	escalationHour?: number;

	@Column({ name: "urgent_letter_escalation_hour", nullable: true })
	urgentLetterEscalationHour?: number;

	@Column({ name: "on_review_letter_escalation_hour", nullable: true })
	onReviewLetterEscalationHour?: number;

	@Column({ name: "urgent_on_review_letter_escalation_hour", nullable: true })
	urgentOnReviewLetterEscalationHour?: number;

	@Column({
		type: "varchar",
		name: "escalation_notification_type",
		default: EEscalationNotificationType.JUMP,
	})
	escalationNotificationType: EEscalationNotificationType;

	@Column({
		type: "varchar",
		name: "escalation_notification_channel",
		default: ENotificationChannel.IN_APP,
	})
	escalationNotificationChannel: ENotificationChannel;

	@Column({ name: "should_collaborator_always_sign", default: false })
	shouldCollaboratorAlwaysSign: boolean;

	@Column({ name: "wait_all_collaborators_before_action", default: false })
	waitAllCollaboratorsBeforeAction: boolean;

	@Column({
		name: "should_direct_record_have_header_and_footer",
		default: true,
	})
	shouldDirectRecordHaveHeaderAndFooter: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_create_direct_record",
	})
	canCreateDirectRecord: boolean;

	/**
	 * Default for record-sending rules. A matching rule always applies the
	 * opposite outcome, so changing this setting intentionally reverses every
	 * configured rule in this unit.
	 */
	@Column({
		type: "boolean",
		default: true,
		name: "record_sending_rules_allow_by_default",
	})
	recordSendingRulesAllowByDefault: boolean;

	@Column({ name: "should_include_for_your_reference_in_cc", default: false })
	shouldIncludeForYourReferenceInCC: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "forward_with_teeter_signature",
	})
	forwardWithTeeterSignature: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "attach_signature_on_attachment",
	})
	attachSignatureOnAttachment: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "can_ro_return",
	})
	canROReturn: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_record_be_edited_by_collaborators",
	})
	canRecordBeEditedByCollaborators: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_record_have_collaborators_name",
	})
	canRecordHaveCollaboratorsName: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_record_be_edited_on_workflow",
	})
	canRecordBeEditedOnWorkflow: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_internal_memo_require_position_based_reference_number",
	})
	canInternalMemoRequirePositionBasedReferenceNumber: boolean;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@OneToOne(
		() => Unit,
		(organization) => organization.configuration,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({
		type: "varchar",
		name: "position_scope_to_fetch",
		default: PositionScopeToFetch.ALL,
	})
	positionScopeToFetch?: PositionScopeToFetch;

	@Column({
		type: "boolean",
		default: false,
		name: "can_collaboration_be_created_for_all",
	})
	canCollaborationBeCreatedForAll: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "can_position_based_records_be_created",
	})
	canPositionBasedRecordsBeCreated: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_position_based_reference_be_used_for_all_types",
	})
	canPositionBasedReferenceBeUsedForAllTypes: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "can_record_date_have_time",
	})
	canRecordDateHaveTime: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_assign_custom_reference_number",
	})
	canAssignCustomReferenceNumber: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_internal_memos_have_sender_information",
	})
	canInternalMemosHaveSenderInformation: boolean;

	@Column({
		type: "varchar",
		nullable: true,
		name: "sender_information_scope",
	})
	recordSenderInformationScope?: ERecordSenderInformationScope;

	@Column({
		type: "boolean",
		default: true,
		name: "can_incoming_assignments_be_separated",
	})
	canIncomingAssignmentsBeSeparated: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_record_date_label_has_localization",
	})
	canRecordDateLabelHasLocalization: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "reference_number_count_first",
	})
	referenceNumberCountFirst: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_user_skip_level",
	})
	canUserSkipLevel: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_user_add_external_for_your_reference",
	})
	canUserAddExternalForYourReference: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_have_tag_based_reference_number",
	})
	canHaveTagBasedReferenceNumber: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_create_bank_related_records",
	})
	canCreateBankRelatedRecords: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_send_to_branch",
	})
	canSendToBranch: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "is_approval_required_for_position_change",
	})
	isApprovalRequiredForPositionChange: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_receive_complaint",
	})
	canReceiveComplaint: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_use_request_form_workflow",
	})
	canUseRequestFormWorkflow: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_receivers_list_have_multiple_column",
	})
	canReceiversListHaveMultipleColumn: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "sort_incoming_records_with_update_order",
	})
	sortIncomingRecordsWithUpdateOrder: boolean;

	@Column({
		type: "varchar",
		nullable: true,
		name: "default_record_language",
	})
	defaultRecordLanguage?: string;

	@Column({
		type: "boolean",
		default: false,
		name: "is_hr_approval_required",
	})
	isHrApprovalRequired: boolean;
}
