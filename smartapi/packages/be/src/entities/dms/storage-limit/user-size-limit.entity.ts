import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";
import { User } from "../../iam/user/user.entity";
import { BaseSizeLimit } from "./base-size-limit.entity";

const schema = "dms";
export const DEFAULT_USER_STORAGE_LIMIT_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

@Entity({
	schema,
	name: "user_size_limits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["userId"])
export class UserSizeLimit extends BaseSizeLimit {
	@Column({ name: "user_id" })
	userId: string;

	@ManyToOne(
		() => User,
		(u) => u.userSizeLimits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user?: User;
}
