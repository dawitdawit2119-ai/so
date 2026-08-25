import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Organization } from "./organization.entity";
import { OneToMany } from "typeorm/decorator/relations/OneToMany";
import { Position } from "./position.entity";
import { Employee } from "./employee.entity";
import { SoftDeleteAudit } from "../../../modules/typeorm/audit.entity";
import { UnitConfiguration } from "./unit-configuration.entity";
import { SuperUnitConfiguration } from "./super-unit-configuration.entity";
import { Project } from "./project.entity";
import { Seal } from "../record-element/seal.entity";
import { RecordHeader } from "../record-element/header.entity";
import { RecordFooter } from "../record-element/footer.entity";
import { Record } from "../../record/record/record.entity";
import { EmployeePosition } from "./employee-position.entity";
import { RecordBox } from "../../record/workflow/record-box.entity";
import { RecordReceivingUnit } from "../../record/record/record-receiving-unit.entity";
import { RecordCC } from "../../record/record/record-cc.entity";
import { RecordTemplate } from "../../record/record/record-template.entity";
import { RecordPrefix } from "../../record/record/record-prefix.entity";
import { RecordSuffix } from "../../record/record/record-suffix.entity";
import { UserRole } from "../user/user-role.entity";
import { RecordSequence } from "../../record/record/record-sequence.entity";
import { PositionType } from "./position-type.entity";
import { RecordCommonRemark } from "../../record/record/record-common-remark.entity";
import { RecordTag } from "../../record/record/record-tag.entity";
import { NotificationReceiver } from "../../notification/notification-receiver.entity";
import { NotificationTemplate } from "../../notification/notification-template.entity";
import { News } from "../../chronicle/cms/news.entity";
import { Goal } from "../../chronicle/cms/goal.entity";
import { Staff } from "../../chronicle/cms/staff.entity";
import { GlobalUnitConfiguration } from "./unit-global-configuration.entity";
import { Plan } from "../../performance/plan/plan.entity";
import { ServiceCategory } from "../../performance/service/service-category.entity";
import { Service } from "../../performance/service/service.entity";
import { Queue } from "../../performance/queue/queue.entity";
import { QueueGroup } from "../../performance/queue/queue-group.entity";
import { Chat } from "../../chronicle/chat/chat.entity";
import { EmployeePlan } from "../../performance/plan/employee-plan.entity";
import { Document } from "../../dms/document/document.entity";
import { Folder } from "../../dms/document/folder.entity";
import { DocumentCollaboratorUnit } from "../../dms/document/document-collaborator-unit.entity";
import { Resource } from "../../record/template/resource.entity";
import { TemplateSettingValue } from "../../record/template/template_setting_value.entity";
import { UnitSizeLimit } from "../../dms/storage-limit/unit-size-limit.entity";
import { AllowedRecordReceivers } from "../../record/record/allowed-record-receivers.entity";
import { UnitSetting } from "./unit-setting.entity";

const schema = "iam";
@Entity({
	schema,
	name: "units",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "organizationId"])
export class Unit extends SoftDeleteAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ name: "key" })
	key: string;

	@Column({ name: "reference_number_prefix", nullable: true })
	referenceNumberPrefix?: string;

	@Column({ name: "organization_id", nullable: true })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(org) => org.units,
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => Position,
		(unit) => unit.unit,
		{ cascade: true },
	)
	positions?: Position[];

	@OneToMany(
		() => PositionType,
		(unit) => unit.unit,
	)
	positionTypes?: PositionType[];

	@OneToMany(
		() => Employee,
		(unit) => unit.unit,
	)
	employees?: Employee[];

	@OneToOne(
		() => UnitConfiguration,
		(config) => config.unit,
		{
			cascade: true,
		},
	)
	configuration?: UnitConfiguration;

	@OneToOne(
		() => SuperUnitConfiguration,
		(configuration) => configuration.unit,
	)
	superUnitConfiguration?: SuperUnitConfiguration;

	@Column({ type: "uuid", name: "parent_unit_id", nullable: true })
	parentUnitId?: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.subUnits,
		{ onDelete: "SET NULL", cascade: true },
	)
	@JoinColumn({ name: "parent_unit_id" })
	parentUnit?: Unit;

	@OneToMany(
		() => Unit,
		(unit) => unit.parentUnit,
	)
	subUnits?: Unit[];

	@OneToMany(
		() => RecordSequence,
		(unit) => unit.unit,
	)
	recordSequences?: RecordSequence[];

	@OneToMany(
		() => RecordTemplate,
		(rrt) => rrt.unit,
	)
	recordTemplates?: RecordTemplate[];

	@OneToMany(
		() => Project,
		(project) => project.unit,
	)
	projects?: Project[];

	@OneToMany(
		() => Seal,
		(unit) => unit.unit,
		{ nullable: true },
	)
	seals?: Seal[];

	@OneToMany(
		() => RecordFooter,
		(unit) => unit.unit,
		{ nullable: true },
	)
	footers?: RecordFooter[];

	@OneToMany(
		() => RecordHeader,
		(unit) => unit.unit,
		{ nullable: true },
	)
	headers?: RecordHeader[];

	@OneToMany(
		() => Record,
		(record) => record.unit,
	)
	records?: Record[];

	@OneToMany(
		() => EmployeePosition,
		(record) => record.unit,
	)
	employeePositions?: EmployeePosition[];

	@OneToMany(
		() => RecordBox,
		(mb) => mb.unit,
	)
	recordBoxes?: RecordBox[];

	@OneToMany(
		() => RecordReceivingUnit,
		(mb) => mb.unit,
	)
	recordReceivingUnits?: RecordReceivingUnit[];

	@OneToMany(
		() => RecordCC,
		(position) => position.unit,
	)
	ccs?: RecordCC[];

	@OneToMany(
		() => RecordPrefix,
		(record) => record.unit,
	)
	recordPrefixes?: RecordPrefix[];

	@OneToMany(
		() => RecordSuffix,
		(record) => record.unit,
	)
	recordSuffixes?: RecordSuffix[];

	@OneToMany(
		() => RecordTag,
		(record) => record.unit,
	)
	recordTags?: RecordTag[];

	@OneToMany(
		() => UserRole,
		(unit) => unit.unit,
		{
			cascade: true,
		},
	)
	userRoles?: UserRole[];

	@OneToMany(
		() => RecordCommonRemark,
		(unit) => unit.unit,
	)
	recordCommonRemarks?: RecordCommonRemark[];

	@OneToMany(
		() => NotificationReceiver,
		(mb) => mb.unit,
	)
	notificatonReceivers?: NotificationReceiver[];

	@OneToMany(
		() => NotificationTemplate,
		(mb) => mb.unit,
	)
	notificationTemplates?: NotificationTemplate[];

	@OneToMany(
		() => Staff,
		(staff) => staff.unit,
		{
			cascade: true,
		},
	)
	staff?: Staff;

	@OneToMany(
		() => Goal,
		(goal) => goal.unit,
		{
			cascade: true,
		},
	)
	goal?: Goal;

	@OneToMany(
		() => News,
		(news) => news.unit,
		{
			cascade: true,
		},
	)
	news?: News;

	@OneToOne(
		() => GlobalUnitConfiguration,
		(config) => config.unit,
		{
			cascade: true,
		},
	)
	globalConfiguration?: GlobalUnitConfiguration;

	@OneToMany(
		() => Queue,
		(queue) => queue.unit,
	)
	queues?: Queue[];

	@OneToMany(
		() => QueueGroup,
		(queueGroup) => queueGroup.unit,
	)
	queueGroups?: QueueGroup[];

	@OneToMany(
		() => Chat,
		(chat) => chat.unit,
	)
	chats?: Chat[];

	@OneToMany(
		() => Plan,
		(plan) => plan.unit,
	)
	plans?: Plan[];

	@OneToMany(
		() => EmployeePlan,
		(ep) => ep.unit,
	)
	employeePlans?: EmployeePlan[];

	@OneToMany(
		() => Document,
		(document) => document.unit,
	)
	documents?: Document[];

	@OneToOne(
		() => UnitSizeLimit,
		(sizeLimit) => sizeLimit.unit,
	)
	unitSizeLimit?: UnitSizeLimit;

	@OneToMany(
		() => Folder,
		(folder) => folder.unit,
	)
	folders?: Folder[];

	@OneToMany(
		() => DocumentCollaboratorUnit,
		(unitShare) => unitShare.unit,
	)
	documentCollaboratorUnits?: DocumentCollaboratorUnit[];

	@OneToMany(
		() => Resource,
		(resource) => resource.unit,
	)
	resources?: Resource[];

	@OneToMany(
		() => TemplateSettingValue,
		(unit) => unit.unit,
	)
	templateSettingValues?: TemplateSettingValue[];

	@OneToMany(
		() => AllowedRecordReceivers,
		(allowedRecordReceivers) => allowedRecordReceivers.unit,
	)
	allowedRecordReceivers?: AllowedRecordReceivers[];

	@OneToMany(
		() => UnitSetting,
		(setting) => setting.unit,
	)
	settings?: UnitSetting[];
}
