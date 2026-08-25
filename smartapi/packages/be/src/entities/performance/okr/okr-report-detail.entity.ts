import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { DetailTask } from "./detail-task.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { EPlanTimeframe } from "../../../utils/enums/performance/plan.enum";
import { OkrReport } from "./okr-report.entity";

const schema = "performance";

@Entity({
	schema,
	name: "okr_report_detail",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OkrReportDetail extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "detail_task_id" })
	detailTaskId: string;

	@ManyToOne(
		() => DetailTask,
		(detailTask) => detailTask.okrReportDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "detail_task_id" })
	detailTask?: DetailTask;

	@Column({ type: "text", nullable: true })
	remarks: string;

	@Column({ type: "uuid", name: "report_id" })
	reportId: string;

	@ManyToOne(
		() => OkrReport,
		(report) => report.okrReportDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "report_id" })
	report?: OkrReport;
}
