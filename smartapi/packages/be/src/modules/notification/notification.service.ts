import { Inject, Injectable } from "@nestjs/common";
import {
	TInAppNotification,
	TInAppReceiver,
	TNotification,
	TSmsNotification,
} from "./notification.dto";
import { ERmqInjectionToken, ERmqPattern } from "../../utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import {
	ENotificationChannel,
	ENotificationStatus,
	Notification,
} from "../../entities/shared/notification.entity";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";
import { QueryParamsDto } from "../../utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "../auth/types/current-user.type";
import { HttpService } from "@nestjs/axios";
import { NotificationRepository } from "./notification.repository";

@Injectable()
export class NotificationService {
	constructor(
		@Inject(ERmqInjectionToken.SMS_SERVICE)
		private readonly rmsRMQClient: ClientProxy,
		@Inject(ERmqInjectionToken.NOTIFICATION_SERVICE)
		private readonly rmqNotificationClient: ClientProxy,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly httpService: HttpService,
		private readonly notificationRepository: NotificationRepository,
	) {}

	async sendNotification(
		payloads: TNotification[],
		entityManager?: EntityManager,
	) {
		const manager = entityManager || this.dataSource.manager;
		console.log("Sending notifications with payloads: ", payloads);
		const notifications: Notification[] = [];

		const positionIds = payloads
			.filter((payload) => payload.positionId && !payload.employeePositionId)
			.map((payload) => payload.positionId);
		const employeePositionIds = payloads
			.filter((payload) => !payload.positionId && payload.employeePositionId)
			.map((payload) => payload.employeePositionId);

		const positionEmployees = positionIds.length
			? await this.notificationRepository.getPositionEmployees(
					positionIds,
					manager,
				)
			: [];
		const employeePositions = employeePositionIds.length
			? await this.notificationRepository.getEmployeePositions(
					employeePositionIds,
					manager,
				)
			: [];

		for (const payload of payloads) {
			const { channel } = payload;
			let receivers: TInAppReceiver[] = [];
			if (payload.positionId && !payload.employeePositionId) {
				const position = positionEmployees.find(
					(pe) => pe.id === payload.positionId,
				);
				if (position) {
					const receiversMap = new Map();
					for (const ep of position.employeePositions) {
						receiversMap.set(ep.employee.userId, {
							id: ep.employee.userId,
							name: ep.employee.name?.am || ep.employee.name?.en,
						});
					}
					receivers = Array.from(receiversMap.values());
				}
			} else if (payload.employeePositionId && !payload.positionId) {
				const employeePosition = employeePositions.find(
					(ep) => ep.id === payload.employeePositionId,
				);
				receivers = [
					{
						id: employeePosition.employee.userId,
						name:
							employeePosition.employee.name.am ||
							employeePosition.employee.name.en,
					},
				];
			} else {
				receivers = [{ id: payload.recipientId, name: payload.recipientName }];
			}

			if (channel === ENotificationChannel.SMS) {
				this.sendSmsNotification({
					channel: ENotificationChannel.SMS,
					appKey: payload.appKey,
					callbackUrl: payload.metadata?.callbackUrl,
					sourceId: payload.recipientId,
					sourceName: payload.recipientName,
					to: payload.recipientPhoneNumber,
					text:
						payload.subject?.am ||
						payload.subject?.en ||
						payload.content?.am ||
						payload.content?.en,
				});
			} else if (channel === ENotificationChannel.EMAIL) {
				this.sendEmailNotification(payload);
			} else if (channel === ENotificationChannel.IN_APP) {
				this.sendInAppNotification({
					channel: ENotificationChannel.IN_APP,
					appKey: payload.appKey,
					sourceId: payload.metadata?.sourceId,
					sourceName: payload.metadata?.sourceName,
					receivers: receivers,
					sender: payload.metadata?.sender,
					senderId: payload.metadata?.senderId,
					subject: payload.subject?.am || payload.subject?.en,
					message: payload.content?.am || payload.content?.en,
					data: payload.metadata,
					url: payload.metadata?.callbackUrl,
					isExternalUrl: payload.metadata?.isExternalUrl,
				});
			}

			notifications.push({
				appKey: payload.appKey,
				channel: payload.channel,
				content: payload.content,
				recipientId: payload.recipientId,
				recipientPhoneNumber: payload.recipientPhoneNumber,
				recipientEmail: payload.recipientEmail,
				recipientName: payload.recipientName,
				positionId: payload.positionId,
				employeePositionId: payload.employeePositionId,
				subject: payload.subject,
				metadata: payload.metadata,
				itemId: payload.itemId,
				itemType: payload.itemType,
				status: ENotificationStatus.SENT,
				isSeen: false,
			} as Notification);
		}

		await manager.getRepository(Notification).insert(notifications);
		return;
	}

	private async findNotifications(
		query: QueryParamsDto<Notification>,
		user: TCurrentUser,
		extraWhere: Partial<Notification> = {},
	) {
		const { skip, take, order } = query || {};
		const where: any[] = [
			{
				recipientId: user.id,
				channel: ENotificationChannel.IN_APP,
				...extraWhere,
			},
		];

		if (user?.employee?.position) {
			where.push(
				{
					positionId: user.employee.position.id,
					channel: ENotificationChannel.IN_APP,
					...extraWhere,
				},
				{
					employeePositionId: user.employee.position.employeePositionId,
					channel: ENotificationChannel.IN_APP,
					...extraWhere,
				},
			);
		}

		const [items, count] = await this.dataSource
			.getRepository(Notification)
			.findAndCount({
				where,
				skip,
				take,
				order,
			});

		return { count, items };
	}

	async findAllNotificationsByRecipientId(
		query: QueryParamsDto<Notification>,
		user: TCurrentUser,
	) {
		return this.findNotifications(query, user);
	}

	async findUnseenNotificationsByRecipientId(
		query: QueryParamsDto<Notification>,
		user: TCurrentUser,
	) {
		return this.findNotifications(query, user, { isSeen: false });
	}

	async readNotification(id: string, user: TCurrentUser) {
		const notification = this.dataSource.getRepository(Notification).findOne({
			where: {
				id,
				recipientId: user.id,
			},
		});

		await this.dataSource.getRepository(Notification).update(id, {
			isSeen: true,
		});

		return notification;
	}

	private sendSmsNotification(payload: TSmsNotification) {
		return this.rmsRMQClient.emit(ERmqPattern.SEND_SMS, payload);
	}

	private sendEmailNotification(payload: TNotification) {
		return this.rmsRMQClient.emit(ERmqPattern.SEND_EMAIL, payload);
	}

	private async sendInAppNotification(payload: TInAppNotification) {
		return this.rmqNotificationClient.emit(
			ERmqPattern.SEND_NOTIFICATION_TO_USERS,
			payload,
		);
	}
}
