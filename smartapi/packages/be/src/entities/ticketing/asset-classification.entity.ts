import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { HeritageAsset } from "./heritage-asset.entity";

const schema = "booking";

@Entity({
	name: "asset_classifications",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AssetClassification extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@OneToMany(
		() => HeritageAsset,
		(heritageAsset) => heritageAsset.assetClassification,
	)
	heritageAssets: HeritageAsset[];
}
