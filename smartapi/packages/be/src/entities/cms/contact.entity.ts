import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "../../utils/dtos/locale-validation.dto";

const schema = "booking";
@Entity({
	name: "contacts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Contact extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	location: LocaleValidationDto;

	@Column({ type: "text", name: "map" })
	map: string;

	@Column({ type: "jsonb", name: "contact_info" })
	contactInfo: string[];

	@Column({ type: "jsonb", name: "opening_hours" })
	openingHours: LocaleArrayValidationDto;
}
