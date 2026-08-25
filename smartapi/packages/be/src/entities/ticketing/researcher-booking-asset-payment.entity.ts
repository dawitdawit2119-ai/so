import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { ETicketBookingPaymentStatus } from "../../utils/enums/ticketing/ticketing.enum";
import { ResearcherBookingPayment } from "./researcher-booking-payment.entity";
import { ResearcherBookingAsset } from "./researcher-booking-asset.entity";
import { HeritageAssetPricing } from "./heritage-asset-pricing.entity";
import { HeritageAsset } from "./heritage-asset.entity";

const schema = "booking";

@Entity({
	name: "researcher_booking_asset_payments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResearcherBookingAssetPayment extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({
		type: "uuid",
		name: "researcher_booking_payment_id",
		nullable: true,
	})
	researcherBookingPaymentId: string;

	@ManyToOne(
		() => ResearcherBookingPayment,
		(dp) => dp.researchBookingAssetPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "researcher_booking_payment_id" })
	researcherBookingPayment: ResearcherBookingPayment;

	@Column({ type: "uuid", name: "researcher_booking_asset_id", nullable: true })
	researcherBookingAssetId: string;

	@ManyToOne(
		() => ResearcherBookingAsset,
		(dp) => dp.researchBookingAssetPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "researcher_booking_asset_id" })
	researcherBookingAsset: ResearcherBookingAsset;

	@Column({ type: "uuid", name: "heritage_asset_pricing_id", nullable: true })
	heritageAssetPricing: string;

	@ManyToOne(
		() => HeritageAssetPricing,
		(dp) => dp.researchBookingAssetPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "heritage_asset_pricing_id" })
	herigateAssetPricing: HeritageAssetPricing;

	@Column({
		type: "numeric",
		default: 0,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	amount: number;
}
