import { TenantAudit } from "../../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { MetabaseDashboard } from "./metabase-dashboard.entity";
import {
	EMetabaseDateFilterOperator,
	EMetabaseNumberFilterOperator,
	EMetabaseParameterType,
	EMetabaseStringFilterOperator,
	EMetabaseTimeGroupingOption,
} from "../../../utils/enums/metabase/metabase.enum";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

const schema = "chronicle";

export class ValueOptionValidationDto extends LocaleValidationDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	value: string;
}

@Entity({
	schema,
	name: "metabase_dashboard_parameters",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class MetabaseDashboardParameter extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "name" })
	key: string;

	@Column({ type: "varchar", name: "parameter_type" })
	parameterType: EMetabaseParameterType;

	@Column({ type: "varchar", name: "date_filter_operator", nullable: true })
	dateFilterOperator: EMetabaseDateFilterOperator;

	@Column({ type: "varchar", name: "string_filter_operator", nullable: true })
	stringFilterOperator: EMetabaseStringFilterOperator;

	@Column({ type: "varchar", name: "number_filter_operator", nullable: true })
	numberFilterOperator: EMetabaseNumberFilterOperator;

	@Column({ type: "varchar", name: "time_grouping_option", nullable: true })
	timeGroupingOption: EMetabaseTimeGroupingOption;

	@Column({ type: "boolean", name: "is_array", default: false })
	isArray: boolean;

	@Column({ type: "text", name: "options_api", nullable: true })
	optionsApi: string;

	@Column({ type: "text", name: "options_selected_field", nullable: true })
	optionsSelectedField: string;

	@Column("text", {
		name: "options_display_columns",
		array: true,
		nullable: true,
	})
	optionsDisplayColumns?: string[];

	@Column({ type: "jsonb", name: "value_options", nullable: true })
	valueOptions: ValueOptionValidationDto[];

	@Column({ name: "metabase_dashboard_id", type: "uuid" })
	metabaseDashboardId?: string;

	@ManyToOne(
		() => MetabaseDashboard,
		(md) => md.metabaseDashboardParameters,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "metabase_dashboard_id" })
	metabaseDashboard?: MetabaseDashboard;
}
