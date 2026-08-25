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
import { Queue } from "./queue.entity";

const schema = "performance";

@Entity({
	schema,
	name: "queue_groups",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class QueueGroup extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "date" })
	date: Date;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.queueGroups,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "jsonb", name: "customer_name", nullable: true })
	customerName: LocaleValidationDto;

	@Column({ type: "varchar", name: "customer_phone", nullable: true })
	customerPhone: string;

	@OneToMany(
		() => Queue,
		(queue) => queue.queueGroup,
		{
			cascade: true,
		},
	)
	queues?: Queue[];
}
