import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";

import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Service } from "../service/service.entity";
import { Execution } from "./execution.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { QueueGroup } from "./queue-group.entity";
import { EQueueStatus } from "../../../utils/enums/performance/queue.enum";
const schema = "performance";

@Entity({
	schema,
	name: "queues",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["date", "positionInQueue", "unitId", "serviceId"])
export class Queue extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "integer", name: "position_in_queue", default: 1 })
	positionInQueue: number;

	@Column({ type: "date" })
	date: Date;

	@Column({ type: "varchar", default: EQueueStatus.QUEUED })
	status: EQueueStatus;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.queues,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "service_id" })
	serviceId: string;

	@ManyToOne(
		() => Service,
		(service) => service.queues,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "service_id" })
	service?: Service;

	@Column({ type: "uuid", name: "queue_group_id" })
	queueGroupId: string;

	@ManyToOne(
		() => QueueGroup,
		(queueGroup) => queueGroup.queues,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "queue_group_id" })
	queueGroup?: QueueGroup;

	@OneToMany(
		() => Execution,
		(execution) => execution.queue,
	)
	executions?: Execution[];
}
