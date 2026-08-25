import { Entity, PrimaryGeneratedColumn, Column, Check } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { Day } from "../../utils/enums/ticketing/ticketing.enum";

const schema = "booking";

@Entity({
	name: "ticket_availabilities",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Check(`"start_time" < "end_time"`)
export class TicketAvailability extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", name: "day" })
	day: Day;

	@Column({ type: "time", name: "start_time" })
	startTime: string;

	@Column({ type: "time", name: "end_time" })
	endTime: string;
}
