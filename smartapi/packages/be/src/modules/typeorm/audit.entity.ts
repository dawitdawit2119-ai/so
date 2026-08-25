import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";
import { formatEthiopianDateAmharic } from "../../utils/date-convertor";
import {
	BeforeInsert,
	BeforeUpdate,
	Column,
	CreateDateColumn,
	DeleteDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	UpdateDateColumn,
} from "typeorm";

@Entity()
export class Audit {
	@CreateDateColumn({
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP",
		name: "created_at",
	})
	createdAt?: Date;

	@UpdateDateColumn({ type: "timestamptz", nullable: true, name: "updated_at" })
	updatedAt?: Date;
}

@Entity()
export class SoftDeleteAudit extends Audit {
	@DeleteDateColumn({ name: "deleted_at", nullable: true })
	deletedAt?: Date;
}

@Entity()
export class TenantAudit extends Audit {
	@Column({
		type: "uuid",
		name: "tenant_id",
	})
	tenantId?: string;
}

@Entity()
export class EthiopianDateTenantAudit extends TenantAudit {
	@Column({ type: "varchar", name: "amharic_created_at", nullable: true })
	amharicCreatedAt?: string;

	@Column({ type: "varchar", name: "amharic_updated_at", nullable: true })
	amharicUpdatedAt?: string;

	@BeforeInsert()
	async setCreatedAmhDate?() {
		this.amharicCreatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);
	}

	@BeforeUpdate()
	async setUpdatedAmhDate?() {
		this.amharicUpdatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);
	}
}

@Entity()
export class EthiopianDateAudit extends Audit {
	@Column({ type: "varchar", name: "amharic_created_at", nullable: true })
	amharicCreatedAt?: string;

	@Column({ type: "varchar", name: "amharic_updated_at", nullable: true })
	amharicUpdatedAt?: string;

	@BeforeInsert()
	async setCreatedAmhDate?() {
		this.amharicCreatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);
	}

	@BeforeUpdate()
	async setUpdatedAmhDate?() {
		this.amharicUpdatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);
	}
}
