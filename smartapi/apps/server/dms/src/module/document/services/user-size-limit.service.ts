import { UserSizeLimit } from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { UserSizeLimitRepository } from "../repositories/user-size-limit.repository";

@Injectable()
export class UserSizeLimitService extends TExtraCrudService<UserSizeLimit> {
	constructor(
		private readonly userSizeLimitRepository: UserSizeLimitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(userSizeLimitRepository, rmsRMQClient);
	}

	async findMyLimit(user: TCurrentUser) {
		return await this.userSizeLimitRepository.findUsersLimit(
			user.id,
			user.employee.position?.id,
		);
	}
}
