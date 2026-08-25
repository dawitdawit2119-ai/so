import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	JoinColumn,
	ManyToOne,
} from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { HeritageAsset } from "./heritage-asset.entity";
import { Researcher } from "./researcher.entity";
import { EResearcherBookingStatus } from "../../utils/enums/ticketing/ticketing.enum";
import { ResearcherBookingAsset } from "./researcher-booking-asset.entity";
import { ResearcherBookingPayment } from "./researcher-booking-payment.entity";

const schema = "booking";

@Entity({
	name: "researcher_bookings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResearcherBooking extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "researcher_id", nullable: true })
	researcherId: string;

	@ManyToOne(
		() => Researcher,
		(dp) => dp.researchBookings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "researcher_id" })
	researcher: Researcher;

	@Column({ type: "timestamp" })
	bookingDate: Date;

	@Column({ type: "text", nullable: true })
	purpose: string;

	@Column({
		type: "varchar",
		default: EResearcherBookingStatus.REQUESTED,
	})
	status: EResearcherBookingStatus;

	@OneToMany(
		() => ResearcherBookingAsset,
		(bd) => bd.researcherBooking,
		{
			cascade: true,
		},
	)
	researchBookingAssets: ResearcherBookingAsset[];

	@OneToMany(
		() => ResearcherBookingPayment,
		(bd) => bd.researcherBooking,
		{
			cascade: true,
		},
	)
	researchBookingPayments: ResearcherBookingPayment[];
}
