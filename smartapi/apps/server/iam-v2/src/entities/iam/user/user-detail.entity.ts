import { Audit } from "@tria-plc/api-common/modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { UserExtension } from "./user-extension.entity";

const schema = "iam";

@Entity({
	schema,
	name: "user_details",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UserDetail extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ nullable: true })
	displayName?: string;

	@OneToOne(
		() => UserExtension,
		(userExtension) => userExtension.userDetail,
	)
	@JoinColumn({ name: "user_extension_id" })
	userExtension?: UserExtension;
}
