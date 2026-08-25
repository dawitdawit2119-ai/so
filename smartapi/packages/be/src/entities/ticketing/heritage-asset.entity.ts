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
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { AssetClassification } from "./asset-classification.entity";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { HeritageAssetPricing } from "./heritage-asset-pricing.entity";
import { ResearcherBookingAsset } from "./researcher-booking-asset.entity";

const schema = "booking";

@Entity({
	name: "heritage_assets",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class HeritageAsset extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", name: "origin" })
	origin: LocaleValidationDto;

	@Column({ type: "jsonb", name: "material" })
	material: LocaleValidationDto;

	@Column({ type: "jsonb", name: "preservation_status" })
	preservationStatus: LocaleValidationDto;

	@Column({ type: "jsonb", name: "location" })
	location: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description_public" })
	descriptionPublic: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description_researcher" })
	descriptionResearcher: LocaleValidationDto;

	@ManyToOne(
		() => AssetClassification,
		(assetClassification) => assetClassification.heritageAssets,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "asset_classification_id" })
	assetClassification: AssetClassification;

	@Column({ type: "uuid", name: "asset_classification_id" })
	assetClassificationId: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@OneToOne(
		() => HeritageAssetPricing,
		(heritageAssetPricing) => heritageAssetPricing.heritageAsset,
	)
	heritageAssetPricing: HeritageAssetPricing;

	@OneToMany(
		() => ResearcherBookingAsset,
		(bd) => bd.heritageAsset,
	)
	researchBookingAssets: ResearcherBookingAsset[];
}
