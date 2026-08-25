import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Position } from "./position.entity";
import { Employee } from "./employee.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EmployeeStamp } from "../record-element/employee-stamp.entity";
import { RecordReceiverEmployee } from "../../record/record/record-receiver-employee.entity";
import { IncomingInstance } from "../../record/workflow/incoming-instance.entity";
import { OutgoingInstance } from "../../record/workflow/outgoing-instance.entity";
import { RecordCollaborator } from "../../record/record/record-collaborator.entity";
import { Unit } from "./unit.entity";
import { Record } from "../../record/record/record.entity";
import { OutgoingHistory } from "../../record/workflow/outgoing-history.entity";
import { Notification } from "../../shared/notification.entity";
import { RecordCC } from "../../record/record/record-cc.entity";
import { RecordSignature } from "../../record/record/record-signature.entity";
import { EmployeePlan } from "../../performance/plan/employee-plan.entity";
import { Plan } from "../../performance/plan/plan.entity";
import { Execution } from "../../performance/queue/execution.entity";
import { PlanTeamMember } from "../../performance/plan/plan-team-member.entity";
import { Achievement } from "../../performance/okr/achievement.entity";
import { DetailTaskParticipant } from "../../performance/okr/detail-task-participant.entity";
import { AdditionalTaskParticipant } from "../../performance/okr/additional-task-participant.entity";
import { OkrReport } from "../../performance/okr/okr-report.entity";
import { DocumentCollaborator } from "../../dms/document/document-collaborator.entity";
import { Document } from "../../dms/document/document.entity";
import { Folder } from "../../dms/document/folder.entity";
import { FavoriteDocument } from "../../dms/document/favorite.entity";
import { EmployeePositionSizeLimit } from "../../dms/storage-limit/employee-position-size-limit.entity";
import { EEmployeePositionStatus } from "../../../utils/enums/statuses/employee-position-status.enum";
import { DelegationTerminationReason } from "./delegation-termination-reason.entity";

const schema = "iam";
@Entity({
	schema,
	name: "employee_positions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class EmployeePosition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "is_delegate", default: false, type: "boolean" })
	isDelegate: boolean;

	@Column({ name: "is_current", default: true, type: "boolean" })
	isCurrent: boolean;

	@Column({
		name: "status",
		type: "varchar",
		default: EEmployeePositionStatus.APPROVED,
	})
	status: EEmployeePositionStatus;

	@Column({ name: "start_date", type: "timestamptz", nullable: true })
	startDate?: Date;

	@Column({ name: "amharic_start_date", type: "text", nullable: true })
	amharicStartDate?: string;

	@Column({ name: "end_date", type: "timestamptz", nullable: true })
	endDate?: Date;

	@Column({ name: "amharic_end_date", type: "text", nullable: true })
	amharicEndDate?: string;

	@Column({ name: "unit_id", nullable: true })
	unitId: string;

	@Column({ name: "delegator_id", nullable: true })
	delegatorId?: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.delegates,
	)
	@JoinColumn({ name: "delegator_id" })
	delegator?: EmployeePosition;

	@OneToMany(
		() => EmployeePosition,
		(ep) => ep.delegator,
	)
	delegates?: EmployeePosition[];

	@ManyToOne(
		() => Unit,
		(org) => org.employeePositions,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "employee_id" })
	employeeId: string;

	@ManyToOne(
		() => Employee,
		(org) => org.employeePositions,
	)
	@JoinColumn({ name: "employee_id" })
	employee?: Employee;

	@Column({ name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(unit) => unit.employeePositions,
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ name: "delegatee_position_id", nullable: true })
	delegateePositionId: string;

	@ManyToOne(
		() => Position,
		(unit) => unit.employeePositions,
	)
	@JoinColumn({ name: "delegatee_position_id" })
	delegateePosition?: Position;

	@Column({ type: "uuid", name: "delegation_letter_id", nullable: true })
	delegationLetterId: string;

	@ManyToOne(
		() => Record,
		(record) => record.employeePositionDelegationLetters,
		{ createForeignKeyConstraints: false },
	)
	@JoinColumn({ name: "delegation_letter_id" })
	delegationLetter?: Record;

	@OneToMany(
		() => EmployeeStamp,
		(stamp) => stamp.employeePosition,
		{ cascade: true },
	)
	stamps?: EmployeeStamp[];

	@OneToMany(
		() => RecordReceiverEmployee,
		(rre) => rre.employeePosition,
	)
	recordReceiverEmployees: RecordReceiverEmployee[];

	@OneToMany(
		() => RecordCollaborator,
		(rre) => rre.employeePosition,
	)
	recordCollaborations: RecordCollaborator[];

	@OneToMany(
		() => IncomingInstance,
		(instance) => instance.assigner,
	)
	incomingInstances: IncomingInstance[];

	@OneToMany(
		() => IncomingInstance,
		(instance) => instance.delegateAssignee,
	)
	delegateIncomingInstanceAssignments: IncomingInstance[];

	@OneToMany(
		() => OutgoingInstance,
		(instance) => instance.completedBy,
	)
	completedOutgoingInstances: OutgoingInstance[];

	@OneToMany(
		() => OutgoingInstance,
		(instance) => instance.dispatchedBy,
	)
	dispatchedOutgoingInstances: OutgoingInstance[];

	@OneToMany(
		() => OutgoingInstance,
		(instance) => instance.currentStep,
	)
	outgoingInstances: OutgoingInstance[];

	@OneToMany(
		() => OutgoingHistory,
		(instance) => instance.delegatedEmployeePosition,
	)
	outgoingHistories?: OutgoingHistory[];

	@OneToMany(
		() => OutgoingHistory,
		(instance) => instance.delegatedEmployeePosition,
	)
	delegatedOutgoingHistories?: OutgoingHistory[];

	@OneToMany(
		() => Record,
		(record) => record.initiator,
	)
	records?: Record[];

	@OneToMany(
		() => Record,
		(record) => record.delegateInitiator,
	)
	delegateRecords?: Record[];

	@OneToMany(
		() => Notification,
		(notification) => notification.employeePosition,
	)
	notifications?: Notification[];

	@OneToMany(
		() => RecordCC,
		(employeePosition) => employeePosition.employeePosition,
	)
	ccs?: RecordCC[];

	@OneToMany(
		() => RecordSignature,
		(employeePosition) => employeePosition.delegator,
	)
	delegatedSignatures?: RecordSignature[];

	@OneToMany(
		() => RecordCC,
		(recordCC) => recordCC.seenByEmployeePosition,
		{ cascade: true },
	)
	recordCCsSeenByEmployeePosition?: RecordCC[];

	@OneToMany(
		() => EmployeePlan,
		(ep) => ep.employeePosition,
	)
	employeePlans?: EmployeePlan[];

	@OneToMany(
		() => Plan,
		(plan) => plan.createdBy,
	)
	createdPlans?: Plan[];

	@OneToOne(
		() => Plan,
		(config) => config.createdBy,
		{
			cascade: true,
		},
	)
	plans?: Plan[];

	@OneToMany(
		() => Plan,
		(plan) => plan.approvedBy,
	)
	approvedPlans?: Plan[];

	@OneToMany(
		() => Plan,
		(plan) => plan.employeePosition,
	)
	assignedPlans?: Plan[];

	@OneToOne(
		() => Plan,
		(config) => config.acceptedBy,
		{
			cascade: true,
		},
	)
	acceptedBy?: Plan[];

	@OneToMany(
		() => Execution,
		(execution) => execution.employeePosition,
	)
	executions?: Execution[];

	@OneToOne(
		() => EmployeePosition,
		(ep) => ep.teamLeader,
	)
	teamLeader?: EmployeePosition;

	@OneToMany(
		() => PlanTeamMember,
		(planTeamMember) => planTeamMember.employeePosition,
	)
	planTeamMembers?: PlanTeamMember[];

	@OneToMany(
		() => Achievement,
		(achievement) => achievement.employeePosition,
	)
	achievements?: Achievement[];

	@OneToMany(
		() => DetailTaskParticipant,
		(detailTaskParticipant) => detailTaskParticipant.employeePosition,
	)
	detailTaskParticipants?: DetailTaskParticipant[];

	@OneToMany(
		() => AdditionalTaskParticipant,
		(additionalTaskParticipant) => additionalTaskParticipant.employeePosition,
	)
	additionalTaskParticipants?: AdditionalTaskParticipant[];

	@OneToMany(
		() => OkrReport,
		(okrReport) => okrReport.employeePosition,
	)
	okrReports?: OkrReport[];

	@OneToMany(
		() => Document,
		(document) => document.initiator,
	)
	documents?: Document[];

	@OneToMany(
		() => Folder,
		(folder) => folder.initiator,
	)
	folders?: Folder[];

	@OneToMany(
		() => DocumentCollaborator,
		(documentCollaborator) => documentCollaborator.employeePosition,
	)
	documentCollaborators?: DocumentCollaborator[];

	@OneToMany(
		() => FavoriteDocument,
		(favoriteDocument) => favoriteDocument.employeePosition,
	)
	favoriteDocuments?: FavoriteDocument[];

	@OneToMany(
		() => EmployeePositionSizeLimit,
		(sizeLimit) => sizeLimit.employeePosition,
	)
	employeePositionSizeLimits?: EmployeePositionSizeLimit[];

	@OneToOne(
		() => DelegationTerminationReason,
		(dtr) => dtr.employeePosition,
	)
	terminationReason?: DelegationTerminationReason;

	@OneToMany(
		() => DelegationTerminationReason,
		(dtr) => dtr.terminatorEmployeePosition,
	)
	delegationTermiator?: DelegationTerminationReason[];
}
