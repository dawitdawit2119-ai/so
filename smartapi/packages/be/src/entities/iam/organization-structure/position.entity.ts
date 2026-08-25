import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import {
	Column,
	Entity,
	JoinColumn,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Organization } from "./organization.entity";
import { ManyToOne } from "typeorm/decorator/relations/ManyToOne";
import { Unit } from "./unit.entity";
import { Employee } from "./employee.entity";
import { EmployeePosition } from "./employee-position.entity";
import { PositionPermission } from "./position-permission.entity";
import { SoftDeleteAudit } from "../../../modules/typeorm/audit.entity";
import { RecordReceiverPosition } from "../../record/record/record-receiver-position.entity";
import { OutgoingInstance } from "../../record/workflow/outgoing-instance.entity";
import { IncomingInstance } from "../../record/workflow/incoming-instance.entity";
import { Project } from "./project.entity";
import { RecordCC } from "../../record/record/record-cc.entity";
import { PositionTypePermission } from "./position-type-permission.entity";
import { PositionType } from "./position-type.entity";
import { PositionPositionType } from "./position-position-type.entity";
import { OutgoingHistory } from "../../record/workflow/outgoing-history.entity";
import { Notification } from "../../shared/notification.entity";
import { PositionConfiguration } from "./position-configuration.entity";
import { Record } from "../../record/record/record.entity";
import { NotificationReceiver } from "../../notification/notification-receiver.entity";
import { RecordViewer } from "../../record/record/record-viewer.entity";
import { Plan } from "../../performance/plan/plan.entity";
import { PositionService } from "../../performance/plan/position-service.entity";
import { PlanTeam } from "../../performance/plan/plan-team.entity";
import { Goal } from "../../performance/okr/goal.entity";
import { GoalParticipant } from "../../performance/okr/goal-participant.entity";
import { MajorTaskParticipant } from "../../performance/okr/major-task-participant.entity";
import { RecordPrefix } from "../../record/record/record-prefix.entity";
import { PositionSizeLimit } from "../../dms/storage-limit/position-size-limit.entity";
import { RecordHeader } from "../record-element/header.entity";
import { RecordFooter } from "../record-element/footer.entity";
import { RecordForwardRoute } from "../../record/record/record-forward-route.entity";

const schema = "iam";
@Entity({
	schema,
	name: "positions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "unitId"])
export class Position extends SoftDeleteAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column()
	key: string;

	@Column({ type: "integer", default: 0 })
	rank: number;

	@Column({ type: "uuid", name: "parent_position_id", nullable: true })
	parentPositionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.subPositions,
		{ onDelete: "CASCADE", cascade: true },
	)
	@JoinColumn({ name: "parent_position_id" })
	parentPosition?: Position;

	@OneToMany(
		() => Position,
		(position) => position.parentPosition,
	)
	subPositions?: Position[];

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(org) => org.positions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(org) => org.positions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => EmployeePosition,
		(unit) => unit.position,
	)
	employeePositions?: EmployeePosition[];

	@OneToMany(
		() => EmployeePosition,
		(unit) => unit.delegateePosition,
	)
	delegateeEmployeePositions?: EmployeePosition[];

	@OneToMany(
		() => PositionPermission,
		(unit) => unit.position,
		{
			cascade: true,
		},
	)
	positionPermission?: PositionPermission[];

	@OneToMany(
		() => RecordReceiverPosition,
		(rrp) => rrp.position,
	)
	recordReceiverPositions: RecordReceiverPosition[];

	@OneToMany(
		() => RecordViewer,
		(user) => user.position,
	)
	recordViewers?: RecordViewer[];

	@OneToMany(
		() => Record,
		(record) => record.initiatorPosition,
	)
	records: Record[];

	@OneToMany(
		() => OutgoingInstance,
		(outgoingInstance) => outgoingInstance.currentStep,
	)
	outgoingInstances: OutgoingInstance[];

	@OneToMany(
		() => RecordCC,
		(position) => position.position,
	)
	ccs?: RecordCC[];

	@OneToMany(
		() => IncomingInstance,
		(incomingInstance) => incomingInstance.assigneePosition,
	)
	incomingInstances: IncomingInstance[];

	@Column({ type: "uuid", name: "project_id", nullable: true })
	projectId: string;

	@ManyToOne(
		() => Project,
		(position) => position.positions,
		{
			onDelete: "RESTRICT",
		},
	)
	@JoinColumn({ name: "project_id" })
	project?: Project;

	@Column({ type: "uuid", nullable: true, name: "position_type_id" })
	positionTypeId: string;

	@ManyToOne(
		() => PositionType,
		(type) => type.positions,
		{ nullable: true, onDelete: "RESTRICT" },
	)
	@JoinColumn({ name: "position_type_id" })
	positionType: PositionType;

	@OneToMany(
		() => PositionTypePermission,
		(ptp) => ptp.positionType,
	)
	positionTypePermissions: PositionTypePermission[];

	@OneToMany(
		() => PositionPositionType,
		(positionPositionType) => positionPositionType.position,
	)
	positionPositionTypes?: PositionPositionType[];

	@OneToMany(
		() => OutgoingHistory,
		(instance) => instance.position,
	)
	outgoingHistories?: OutgoingHistory[];

	@OneToMany(
		() => Notification,
		(instance) => instance.position,
	)
	notifications?: Notification[];

	@OneToOne(
		() => PositionConfiguration,
		(instance) => instance.position,
	)
	configuration?: PositionConfiguration[];

	@OneToMany(
		() => NotificationReceiver,
		(notificationReceiver) => notificationReceiver.position,
	)
	notificationReceivers?: Notification[];

	@OneToOne(
		() => Plan,
		(config) => config.position,
		{
			cascade: true,
		},
	)
	plans?: Plan[];

	@OneToOne(
		() => PositionService,
		(config) => config.position,
		{
			cascade: true,
		},
	)
	positionServices?: PositionService[];

	@OneToMany(
		() => PlanTeam,
		(planTeam) => planTeam.position,
	)
	planTeams?: PlanTeam[];

	@OneToMany(
		() => Goal,
		(goal) => goal.position,
	)
	goals?: Goal[];

	@OneToMany(
		() => GoalParticipant,
		(goalParticipant) => goalParticipant.position,
	)
	goalParticipants?: GoalParticipant[];

	@OneToMany(
		() => MajorTaskParticipant,
		(majorTaskParticipant) => majorTaskParticipant.position,
	)
	majorTaskParticipants?: MajorTaskParticipant[];

	@OneToMany(
		() => RecordPrefix,
		(recordPrefix) => recordPrefix.position,
	)
	recordPrefixes?: RecordPrefix[];

	@OneToOne(
		() => PositionSizeLimit,
		(sizeLimit) => sizeLimit.position,
	)
	positionSizeLimit?: PositionSizeLimit;

	@OneToMany(
		() => RecordHeader,
		(header) => header.position,
	)
	headers?: RecordHeader[];

	@OneToMany(
		() => RecordFooter,
		(footer) => footer.position,
	)
	footers?: RecordFooter[];

	@OneToMany(
		() => RecordForwardRoute,
		(route) => route.currentPosition,
	)
	forwardRoutes?: RecordForwardRoute[];

	@OneToMany(
		() => RecordForwardRoute,
		(route) => route.targetPosition,
	)
	targetForwardRoutes?: RecordForwardRoute[];
}
