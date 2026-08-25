import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "../../utils/dtos/locale-validation.dto";
import { EPriceType } from "../../utils/enums/cms/cms.enum";

const schema = "booking";
@Entity({
	name: "pricings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Pricing extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({
		type: "numeric",
		name: "price",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	price: number;

	@Column({ type: "jsonb", name: "price_type" })
	priceType: LocaleValidationDto;

	@Column({ type: "jsonb", name: "features" })
	features: LocaleArrayValidationDto;
}
