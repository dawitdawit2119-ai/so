import { EIAMDbSchema, EIAMEntityName, User } from "@tria-plc/iamapi-common";
import { Entity, JoinColumn, OneToOne } from "typeorm";
import { UserDetail } from "./user-detail.entity";

@Entity({
	schema: EIAMDbSchema.IAM,
	name: EIAMEntityName.USERS,
	synchronize: false,
})
export class UserExtension extends User {
	@OneToOne(
		() => UserDetail,
		(userDetail) => userDetail.userExtension,
		{
			cascade: true,
			nullable: true,
		},
	)
	@JoinColumn({ name: "user_detail_id" })
	userDetail?: UserDetail;
}
