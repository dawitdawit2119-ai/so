import { Audit } from "../../../modules/typeorm/audit.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MinioFileOptions } from "../../../modules/minio/minio.type";

const schema = "chronicle";

@Entity({
	schema,
	name: "customer_complaints",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class CustomerComplaint extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "full_name" })
	fullName: string;

	@Column({ type: "text", name: "phone_number" })
	phoneNumber: string;

	@Column({ type: "text", name: "sub_city" })
	subCity: string;

	@Column({ type: "text", name: "woreda" })
	woreda: string;

	@Column({ type: "text", name: "house_number" })
	houseNumber: string;

	@Column({ type: "text", name: "institution" })
	institution: string;

	@Column({ type: "text", name: "complaint_place" })
	complaintPlace: string;

	@Column({ type: "text", name: "complaint_detail" })
	complaintDetail: string;

	@Column({ type: "text", name: "desired_resolution" })
	desiredResolution: string;

	@Column({ type: "jsonb", nullable: true })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ unique: true, type: "text", name: "access_number" })
	accessNumber: string;
}
