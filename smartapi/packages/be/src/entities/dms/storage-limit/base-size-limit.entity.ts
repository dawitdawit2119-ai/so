import { Column, PrimaryGeneratedColumn } from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";

export const BigIntColumnTransformer = {
	to: (value?: number | null) => value ?? 0,
	from: (value?: string | number | null) =>
		value === null || value === undefined ? 0 : Number(value),
};

export abstract class BaseSizeLimit extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({
		name: "storage_limit_bytes",
		type: "bigint",
		default: 0,
		transformer: BigIntColumnTransformer,
	})
	storageLimitBytes: number;

	@Column({
		name: "storage_used_bytes",
		type: "bigint",
		default: 0,
		transformer: BigIntColumnTransformer,
	})
	storageUsedBytes: number;
}
