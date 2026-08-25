import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Queue } from "./queue.entity";
import { EWeekDay } from "../../../utils/enums/performance/working-day.enum";
import { Position } from "../../iam/organization-structure/position.entity";
import { Service } from "../service/service.entity";
import { PositionService } from "../plan/position-service.entity";

const schema = "performance";

@Entity({
	schema,
	name: "working_days",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class WorkingDay extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", name: "week_day" })
	weekDay: EWeekDay;

	@Column({ type: "uuid", name: "position_service_id" })
	positionServiceId: string;

	@ManyToOne(
		() => PositionService,
		(p) => p.workingDays,
	)
	@JoinColumn({ name: "position_service_id" })
	positionService: PositionService;

	@Column({ unique: true })
	slug: string;

	@Column({ type: "time", name: "start_time" })
	startTime: string;

	@Column({ type: "time", name: "end_time" })
	endTime: string;
}
