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
import { Position } from "../../iam/organization-structure/position.entity";
import { Service } from "../service/service.entity";
import { EmployeePlan } from "./employee-plan.entity";
import { WorkingDay } from "../queue/working-date.entity";

const schema = "performance";

@Entity({
	schema,
	name: "position_services",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["positionId", "serviceId"])
export class PositionService extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.positionServices,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ type: "uuid", name: "service_id" })
	serviceId: string;

	@ManyToOne(
		() => Service,
		(service) => service.positionServices,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "service_id" })
	service?: Service;

	@OneToMany(
		() => WorkingDay,
		(rrp) => rrp.positionService,
	)
	workingDays: WorkingDay[];
}
