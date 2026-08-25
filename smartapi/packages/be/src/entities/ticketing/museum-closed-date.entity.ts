import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";

const schema = "booking";

@Entity({
	name: "museum_closed_dates",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class MuseumClosedDate extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "timestamp", name: "date" })
	date: Date;

	@Column({ type: "time", name: "start_time" })
	startTime: string;

	@Column({ type: "time", name: "end_time" })
	endTime: string;
}
