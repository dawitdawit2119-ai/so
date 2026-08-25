import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import {
	DEFAULT_USER_STORAGE_LIMIT_BYTES,
	UserSizeLimit,
} from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class UserSizeLimitRepository extends TExtraCrudRepository<UserSizeLimit> {
	constructor(
		@InjectRepository(UserSizeLimit)
		private readonly userSizeLimitRepo: Repository<UserSizeLimit>,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {
		super(userSizeLimitRepo, "userId");
	}

	async findUsersLimit(userId: string, positionId: string) {
		const [limit, positionLimit] = await Promise.all([
			this.userSizeLimitRepo.findOne({
				where: { userId },
			}),
			this.dataSource.getRepository(PositionSizeLimit).findOne({
				where: { positionId },
				select: {
					id: true,
					storageLimitBytes: true,
					storageUsedBytes: true,
				},
			}),
		]);

		if (limit) {
			limit.storageLimitBytes =
				positionLimit?.storageLimitBytes ?? limit.storageLimitBytes;
			return limit;
		}

		const newLimit = await this.createUserLimit(userId);
		newLimit.storageLimitBytes =
			positionLimit?.storageLimitBytes ?? newLimit.storageLimitBytes;
		return newLimit;
	}

	private async createUserLimit(userId: string) {
		const item = this.userSizeLimitRepo.create({
			userId,
			storageLimitBytes: DEFAULT_USER_STORAGE_LIMIT_BYTES,
			storageUsedBytes: 0,
		});
		await this.userSizeLimitRepo.insert(item);
		return item;
	}
}
