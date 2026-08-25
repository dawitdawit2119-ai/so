import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { HeritageAsset } from "./heritage-asset.entity";
import { ResearcherBooking } from "./researcher-booking.entity";
import { ResearcherBookingAssetPayment } from "./researcher-booking-asset-payment.entity";

const schema = "booking";

@Entity({
	name: "researcher_booking_assets",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResearcherBookingAsset extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "researcher_booking_id", nullable: true })
	researcherBookingId: string;

	@ManyToOne(
		() => ResearcherBooking,
		(dp) => dp.researchBookingAssets,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "researcher_booking_id" })
	researcherBooking: ResearcherBooking;

	@Column({ type: "uuid", name: "heritage_asset_id", nullable: true })
	heritageAssetId: string;

	@ManyToOne(
		() => HeritageAsset,
		(dp) => dp.researchBookingAssets,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "heritage_asset_id" })
	heritageAsset: HeritageAsset;

	@OneToMany(
		() => ResearcherBookingAssetPayment,
		(bd) => bd.researcherBookingAsset,
		{
			cascade: true,
		},
	)
	researchBookingAssetPayments: ResearcherBookingAssetPayment[];
}
