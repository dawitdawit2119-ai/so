import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { HeritageAsset } from "./heritage-asset.entity";
import { ResearcherBooking } from "./researcher-booking.entity";

const schema = "booking";

@Entity({
	name: "researchers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Researcher extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "full_name" })
	fullName: string;

	@Column({ type: "text", name: "email", unique: true, nullable: true })
	email: string;

	@Column({ type: "text", name: "phone", nullable: true })
	phone: string;

	@Column({ type: "text", name: "institution", nullable: true })
	institution: string;

	@Column({ type: "text", name: "field_of_study", nullable: true })
	fieldOfStudy: string;

	@OneToMany(
		() => ResearcherBooking,
		(bd) => bd.researcher,
	)
	researchBookings: ResearcherBooking[];
}
