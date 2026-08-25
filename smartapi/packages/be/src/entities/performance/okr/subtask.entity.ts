import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { DetailTask } from "./detail-task.entity";

const schema = "performance";

@Entity({
	schema,
	name: "subtask",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Subtask extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "detail_task_id" })
	detailTaskId: string;

	@Column({ type: "int", nullable: true })
	month?: number | null;

	@ManyToOne(
		() => DetailTask,
		(detailTask) => detailTask.subTasks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "detail_task_id" })
	detailTask?: DetailTask;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		nullable: true,
		precision: 10,
		scale: 2,
	})
	weight?: number | null;
}
