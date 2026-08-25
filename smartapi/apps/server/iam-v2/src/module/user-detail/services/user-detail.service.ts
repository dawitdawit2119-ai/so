import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { UserExtension } from "../../../entities/iam/user/user-extension.entity";
import { Repository } from "typeorm";

@Injectable()
export class UserDetailService {
	constructor(
		@InjectRepository(UserExtension)
		private readonly userExtensionRepository: Repository<UserExtension>,
	) {}

	findAll(): Promise<UserExtension[]> {
		return this.userExtensionRepository.find({
			relations: { userDetail: true },
		});
	}
}
