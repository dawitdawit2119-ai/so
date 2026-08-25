import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
} from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { HeritageAsset } from "./heritage-asset.entity";
import { EHeritageAssetPriceType } from "../../utils/enums/ticketing/ticketing.enum";
import { ResearcherBookingAssetPayment } from "./researcher-booking-asset-payment.entity";

const schema = "booking";

@Entity({
	name: "heritage_asset_pricings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class HeritageAssetPricing extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@OneToOne(() => HeritageAsset, { onDelete: "CASCADE" })
	@JoinColumn({ name: "heritage_asset_id" })
	heritageAsset: HeritageAsset;

	@Column({ type: "uuid", name: "heritage_asset_id" })
	heritageAssetId: string;

	@Column({
		type: "varchar",
		default: EHeritageAssetPriceType.RESEARCH,
		name: "price_type",
	})
	priceType: EHeritageAssetPriceType;

	@Column({
		type: "numeric",
		name: "price",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	price: number;

	@OneToMany(
		() => ResearcherBookingAssetPayment,
		(bd) => bd.herigateAssetPricing,
	)
	researchBookingAssetPayments: ResearcherBookingAssetPayment[];
}
