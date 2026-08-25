import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Check,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Execution } from "./execution.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

const schema = "performance";

@Entity({
	schema,
	name: "feedbacks",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Check(`"grade" >= 1 AND "grade" <= 10`)
export class Feedback extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "execution_id" })
	executionId: string;

	@ManyToOne(
		() => Execution,
		(execution) => execution.feedbacks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "execution_id" })
	execution?: Execution;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", nullable: true })
	comment: string;

	@Column({ type: "integer" })
	grade: number;
}
