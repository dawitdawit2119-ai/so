import {
	ENotificationChannel,
	Notification,
} from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DMS_NOTIFICATION_APP_KEY } from "src/util/dms-notification.constants";
import { DmsErrors } from "src/util/dms-errors";

@Injectable()
export class DmsNotificationService {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {}

	private buildRecipientWhere(
		user: TCurrentUser,
		extraWhere: Partial<Notification> = {},
	): Array<Partial<Notification>> {
		const baseWhere = {
			channel: ENotificationChannel.IN_APP,
			appKey: DMS_NOTIFICATION_APP_KEY,
			...extraWhere,
		};

		const where: Array<Partial<Notification>> = [
			{ recipientId: user.id, ...baseWhere },
		];

		if (user?.employee?.position) {
			where.push(
				{ positionId: user.employee.position.id, ...baseWhere },
				{
					employeePositionId: user.employee.position.employeePositionId,
					...baseWhere,
				},
			);
		}

		return where;
	}

	private async findNotifications(
		query: QueryParamsDto<Notification>,
		user: TCurrentUser,
		extraWhere: Partial<Notification> = {},
	) {
		const { skip, take, order } = query || {};
		const where = this.buildRecipientWhere(user, extraWhere);

		const [items, count] = await this.dataSource
			.getRepository(Notification)
			.findAndCount({
				where,
				skip,
				take,
				order: order ?? { createdAt: "DESC" },
			});

		return { count, items };
	}

	async findAll(query: QueryParamsDto<Notification>, user: TCurrentUser) {
		return this.findNotifications(query, user);
	}

	async findUnseen(query: QueryParamsDto<Notification>, user: TCurrentUser) {
		return this.findNotifications(query, user, { isSeen: false });
	}

	async countUnseen(user: TCurrentUser) {
		const repo = this.dataSource.getRepository(Notification);
		const where = this.buildRecipientWhere(user, { isSeen: false });
		const count = await repo.count({ where });
		return { count };
	}

	async markAsRead(id: string, user: TCurrentUser) {
		const repo = this.dataSource.getRepository(Notification);
		const where = this.buildRecipientWhere(user).map((clause) => ({
			id,
			...clause,
		}));
		const notification = await repo.findOne({ where });

		if (!notification) {
			throw new NotFoundException(DmsErrors.NOTIFICATION_NOT_FOUND);
		}

		await repo.update(id, { isSeen: true });
		return { ...notification, isSeen: true };
	}
}
