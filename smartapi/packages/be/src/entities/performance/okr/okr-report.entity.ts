import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { DetailTask } from "./detail-task.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { EPlanTimeframe } from "../../../utils/enums/performance/plan.enum";
import { OkrReportDetail } from "./okr-report-detail.entity";
import { PlanYear } from "../plan/plan-year.entity";

const schema = "performance";

@Entity({
	schema,
	name: "okr_report",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OkrReport extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@Column({ type: "varchar" })
	timeframe: EPlanTimeframe;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.okrReports,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "uuid", name: "plan_year_id" })
	planYearId: string;

	@ManyToOne(
		() => PlanYear,
		(planYear) => planYear.okrReports,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "plan_year_id" })
	planYear?: PlanYear;

	@Column({ type: "integer", nullable: true })
	year: number;

	@Column({ type: "integer", nullable: true })
	month: number;

	@Column({ type: "integer", nullable: true })
	week: number;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ name: "amharic_start_date" })
	amharicStartDate: string;

	@Column({ type: "timestamptz", name: "end_date" })
	endDate: Date;

	@Column({ name: "amharic_end_date" })
	amharicEndDate: string;

	@OneToMany(
		() => OkrReportDetail,
		(okrReportDetail) => okrReportDetail.report,
	)
	okrReportDetails: OkrReportDetail[];
}
