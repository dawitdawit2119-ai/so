import {
	Inject,
	Injectable,
	Logger,
	NotFoundException,
	OnModuleInit,
} from "@nestjs/common";
import { DataSource, EntityManager, In } from "typeorm";
import * as Handlebars from "handlebars";
import {
	ClientProxy,
	ClientProxyFactory,
	Transport,
} from "@nestjs/microservices";

// Entities
import { NotificationEvent } from "../../entities/notification/notification-event.entity";
import { NotificationReceiver } from "../../entities/notification/notification-receiver.entity";
import { Position } from "../../entities/iam/organization-structure/position.entity";
import { PositionType } from "../../entities/iam/organization-structure/position-type.entity";
import { User } from "../../entities/iam/user/user.entity";

// DTOs and Enums
import { TInAppNotification } from "./notification.dto";
import { ENotificationEventKey } from "../../utils/enums/notification/notification.enum";
import { ERmqInjectionToken, ERmqPattern } from "../../utils/enums/queue.enum";
import { ENotificationChannel } from "../../entities/shared/notification.entity";
import { TCurrentUser } from "../auth/types/current-user.type";
import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";
const jmespath = require("jmespath");

interface NotificationTask {
	channel: ENotificationChannel;
	subject: Record<string, string>;
	body: Record<string, string>;
	recipients: User[];
}

interface TemplateContent {
	subject: Record<string, string>;
	body: Record<string, string>;
}

@Injectable()
export class NotificationEventService implements OnModuleInit {
	private readonly logger = new Logger(NotificationEventService.name);
	private client: ClientProxy;

	constructor(
		private readonly dataSource: DataSource,
		@Inject(ERmqInjectionToken.NOTIFICATION_SERVICE)
		private readonly rmqNotificationClient: ClientProxy,
	) {
		Handlebars.registerHelper(
			"initiatorName",
			(
				initiatedAs: string,
				initiatorPosition: Position,
				initiator: EmployeePosition,
				lang = "am",
			) => {
				if (!initiatorPosition && !initiator) return "";
				if (initiatedAs === "position") {
					return initiatorPosition?.name?.[lang] || "";
				}
				return initiator.employee.user?.name?.[lang] || "";
			},
		);
	}

	onModuleInit() {
		this.client = ClientProxyFactory.create({
			transport: Transport.TCP,
			options: { host: "localhost", port: 8877 },
		});
	}

	// async sendNotification(value: number) {
	// 	const result = await this.client.send({ cmd: 'send_notification' }, { value }).toPromise();
	// 	return result;
	// }

	async sendNotification(
		manager: EntityManager,
		key: ENotificationEventKey,
		unitId: string,
		context: Record<string, any>,
		user?: TCurrentUser,
	): Promise<void> {
		const event = await this.getNotificationEvent(key, unitId, manager);

		if (!event.notificationReceivers?.length) {
			this.logger.warn(`No receivers found for notification event "${key}"`);
			return;
		}

		const uniqueReceivers = this.deduplicateReceivers(
			event.notificationReceivers,
		);
		const [positionUsers, positionTypeUsers] = await this.fetchPositionUsers(
			manager,
			uniqueReceivers,
			context,
			unitId,
		);

		const sendTasks = await this.buildSendTasks(
			event.notificationTemplates || [],
			uniqueReceivers,
			context,
			positionUsers,
			positionTypeUsers,
			unitId,
		);

		const filteredSendTask = sendTasks
			.map((task) => ({
				...task,
				recipients: task.recipients.filter(
					(recipient) => recipient.id !== user?.id,
				),
			}))
			.filter((task) => task.recipients.length);

		await this.dispatchAll(filteredSendTask);
	}

	private async getNotificationEvent(
		key: ENotificationEventKey,
		unitId: string,
		manager?: EntityManager,
	): Promise<NotificationEvent> {
		const eventRepo = manager
			? manager.getRepository(NotificationEvent)
			: this.dataSource.getRepository(NotificationEvent);
		const event = await eventRepo
			.createQueryBuilder("event")
			.leftJoinAndSelect(
				"event.notificationReceivers",
				"notificationReceivers",
				"notificationReceivers.unitId IS NULL OR notificationReceivers.unitId = :unitId",
				{ unitId },
			)
			.leftJoinAndSelect(
				"notificationReceivers.notificationReceiverField",
				"notificationReceiverField",
			)
			.leftJoinAndSelect("event.notificationTemplates", "notificationTemplates")
			.where("event.key = :key", { key })
			.getOne();

		if (!event) {
			throw new NotFoundException(`Notification event "${key}" not found`);
		}

		return event;
	}

	private deduplicateReceivers(
		receivers: NotificationReceiver[],
	): NotificationReceiver[] {
		const receiverMap = new Map<string, NotificationReceiver>();

		for (const receiver of receivers) {
			const key = `${receiver.positionId || ""}|${receiver.positionTypeId || ""}|${receiver.notificationReceiverFieldId || ""}|${receiver.unitIdKey || ""}`;

			const existing = receiverMap.get(key);

			if (!existing || (receiver.unitId && !existing.unitId)) {
				receiverMap.set(key, receiver);
			}
		}

		return Array.from(receiverMap.values());
	}

	private resolveUnitIds(
		receiver: NotificationReceiver,
		context: Record<string, any>,
		fallbackUnitId: string,
	): string[] {
		let resolved: string[] = [];

		if (receiver.unitIdKey) {
			const results = jmespath.search(context, receiver.unitIdKey);
			resolved = Array.isArray(results) ? results : [results];
		} else {
			if (resolved.length === 0 && receiver.unitId) {
				resolved = [receiver.unitId];
			}

			if (resolved.length === 0 && fallbackUnitId) {
				resolved = [fallbackUnitId];
			}
		}

		return resolved;
	}

	private async fetchPositionUsers(
		manager: EntityManager,
		receivers: NotificationReceiver[],
		context: Record<string, any>,
		fallbackUnitId: string,
	): Promise<[Map<string, User[]>, Map<string, User[]>]> {
		const positionUserMap = new Map<string, User[]>();
		const positionTypeUserMap = new Map<string, User[]>();

		const positionIds = Array.from(
			new Set(receivers.filter((r) => r.positionId).map((r) => r.positionId)),
		);

		const positionTypeUnitPairs: { positionTypeId: string; unitId: string }[] =
			[];
		for (const receiver of receivers) {
			if (receiver.positionTypeId) {
				const unitIds = this.resolveUnitIds(receiver, context, fallbackUnitId);
				for (const unitId of unitIds) {
					positionTypeUnitPairs.push({
						positionTypeId: receiver.positionTypeId,
						unitId,
					});
				}
			}
		}

		const uniquePositionTypeIds = Array.from(
			new Set(positionTypeUnitPairs.map((p) => p.positionTypeId)),
		);
		const uniqueUnitIds = Array.from(
			new Set(positionTypeUnitPairs.map((p) => p.unitId)),
		);

		const [positions, positionTypes] = await Promise.all([
			this.fetchPositions(positionIds, manager),
			this.fetchPositionTypes(uniquePositionTypeIds, uniqueUnitIds, manager),
		]);

		const allPositionUsers = this.mapPositionUsers(positions);
		const allPositionTypeUsers = this.mapPositionTypeUsers(positionTypes);

		for (const receiver of receivers) {
			if (receiver.positionId) {
				const users = allPositionUsers.get(receiver.positionId) || [];
				positionUserMap.set(receiver.id, users);
			}

			if (receiver.positionTypeId) {
				const unitIds = this.resolveUnitIds(receiver, context, fallbackUnitId);
				const users: User[] = [];

				for (const unitId of unitIds) {
					const key = `${unitId}:${receiver.positionTypeId}`;
					const found = allPositionTypeUsers.get(key);
					if (found) users.push(...found);
				}

				positionTypeUserMap.set(receiver.id, users);
			}
		}

		return [positionUserMap, positionTypeUserMap];
	}

	private async fetchPositions(
		positionIds: string[],
		manager?: EntityManager,
	): Promise<Position[]> {
		if (!positionIds.length) return [];

		const positionRepo = manager
			? manager.getRepository(Position)
			: this.dataSource.getRepository(Position);

		return positionRepo.find({
			where: { id: In(positionIds) },
			relations: { employeePositions: { employee: { user: true } } },
		});
	}

	private async fetchPositionTypes(
		positionTypeIds: string[],
		unitIds: string[],
		manager?: EntityManager,
	): Promise<PositionType[]> {
		if (!positionTypeIds.length || !unitIds.length) return [];

		const positionTypeRepo = manager
			? manager.getRepository(PositionType)
			: this.dataSource.getRepository(PositionType);

		return positionTypeRepo
			.createQueryBuilder("pt")
			.leftJoinAndSelect("pt.positions", "p")
			.leftJoinAndSelect("p.employeePositions", "ep")
			.leftJoinAndSelect("ep.employee", "e")
			.leftJoinAndSelect("e.user", "u")
			.where("pt.id IN (:...positionTypeIds)", { positionTypeIds })
			.andWhere("p.unitId IN (:...unitIds)", { unitIds })
			.getMany();
	}

	private mapPositionUsers(positions: Position[]): Map<string, User[]> {
		const map = new Map<string, User[]>();

		for (const position of positions) {
			const users = position.employeePositions
				.map((ep) => ep.employee.user)
				.filter((user) => user != null);
			map.set(position.id, users);
		}

		return map;
	}

	private mapPositionTypeUsers(
		positionTypes: PositionType[],
	): Map<string, User[]> {
		const map = new Map<string, User[]>();

		for (const positionType of positionTypes) {
			for (const position of positionType.positions) {
				const key = `${position.unitId}:${positionType.id}`;

				const users = position.employeePositions
					.map((ep) => ep.employee?.user)
					.filter((user): user is User => !!user);

				if (!map.has(key)) {
					map.set(key, []);
				}

				map.get(key).push(...users);
			}
		}

		return map;
	}

	private async buildSendTasks(
		templates: any[],
		receivers: NotificationReceiver[],
		context: Record<string, any>,
		positionUsers: Map<string, User[]>,
		positionTypeUsers: Map<string, User[]>,
		fallbackUnitId: string,
	): Promise<NotificationTask[]> {
		const sendTasks: NotificationTask[] = [];

		for (const receiver of receivers) {
			const channels = this.getReceiverChannels(receiver);

			for (const channel of channels) {
				const template = this.findTemplate(templates, channel, receiver.id);

				if (!template) {
					this.logger.warn(
						`No template found for receiver ${receiver.id} and channel ${channel}`,
					);
					continue;
				}

				const compiledContent = this.compileTemplateContent(template, context);
				const recipients = this.resolveRecipients(
					receiver,
					context,
					positionUsers,
					positionTypeUsers,
					fallbackUnitId,
				);

				if (recipients.length > 0) {
					sendTasks.push({
						channel,
						subject: compiledContent.subject,
						body: compiledContent.body,
						recipients,
					});
				}
			}
		}

		return sendTasks;
	}

	private getReceiverChannels(
		receiver: NotificationReceiver,
	): ENotificationChannel[] {
		const channels: ENotificationChannel[] = [];

		if (receiver.sendEmail) channels.push(ENotificationChannel.EMAIL);
		if (receiver.sendSms) channels.push(ENotificationChannel.SMS);
		if (receiver.sendInApp) channels.push(ENotificationChannel.IN_APP);

		return channels;
	}

	private findTemplate(
		templates: any[],
		channel: ENotificationChannel,
		receiverId: string,
	): any | null {
		let found = templates.find(
			(template) =>
				template.channel === channel &&
				template.notificationReceiverId === receiverId,
		);

		if (found) return found;

		found = templates.find(
			(template) =>
				template.channel === ENotificationChannel.ALL &&
				template.notificationReceiverId === receiverId,
		);

		if (found) return found;

		found = templates.find(
			(template) =>
				template.channel === channel &&
				template.notificationReceiverId === null,
		);

		if (found) return found;

		return templates.find(
			(template) =>
				template.channel === ENotificationChannel.ALL &&
				template.notificationReceiverId === null,
		);
	}

	private compileTemplateContent(
		template: any,
		context: Record<string, any>,
	): TemplateContent {
		const compileField = (
			field: string | null | undefined,
			defaultValue = "",
		): string => {
			if (!field) return defaultValue;
			try {
				return Handlebars.compile(field)(context);
			} catch (error) {
				this.logger.error(
					`Template compilation error: ${error.message}`,
					error.stack,
				);
				return defaultValue;
			}
		};

		return {
			subject: {
				am: compileField(template.subject?.am),
				en: compileField(template.subject?.en),
			},
			body: {
				am: compileField(template.body?.am, ""),
				en: compileField(template.body?.en, ""),
			},
		};
	}

	private resolveRecipients(
		receiver: NotificationReceiver,
		context: Record<string, any>,
		positionUsers: Map<string, User[]>,
		positionTypeUsers: Map<string, User[]>,
		fallbackUnitId: string,
	): User[] {
		const recipients: User[] = [];

		if (receiver.notificationReceiverField?.key) {
			const dynamicRecipients = this.resolveDynamicReceiverField(
				receiver.notificationReceiverField.key,
				context,
			);
			if (Array.isArray(dynamicRecipients)) {
				recipients.push(...dynamicRecipients);
			} else if (dynamicRecipients) {
				recipients.push(dynamicRecipients);
			}
		}

		if (receiver.positionTypeId) {
			return positionTypeUsers.get(receiver.id);
		}

		if (receiver.positionId) {
			return positionUsers.get(receiver.id);
		}

		return recipients.filter(
			(user, index, self) => index === self.findIndex((u) => u.id === user.id),
		);
	}

	private async dispatchAll(tasks: NotificationTask[]): Promise<void> {
		const dispatchPromises = tasks.map((task) => this.dispatch(task));
		await Promise.allSettled(dispatchPromises);
	}

	private async dispatch(task: NotificationTask): Promise<void> {
		try {
			switch (task.channel) {
				case ENotificationChannel.IN_APP:
					await this.sendInAppNotification({
						channel: ENotificationChannel.IN_APP,
						appKey: "",
						sourceId: "",
						sourceName: "",
						receivers: task.recipients.map((recipient) => ({
							id: recipient.id,
							name: recipient.name?.am || recipient.name?.en || "",
						})),
						sender: "",
						senderId: "",
						subject: JSON.stringify(task.subject),
						message: JSON.stringify(task.body),
						data: "",
						url: "",
						isExternalUrl: false,
					});
					break;
				case ENotificationChannel.EMAIL:
				case ENotificationChannel.SMS:
					this.logger.log(
						`Dispatching ${task.channel} notification to ${task.recipients.length} recipients`,
					);
					break;
				default:
					this.logger.warn(`Unhandled notification channel: ${task.channel}`);
			}
		} catch (error) {
			this.logger.error(
				`Failed to dispatch ${task.channel} notification: ${error.message}`,
				error.stack,
			);
		}
	}

	private async sendInAppNotification(
		payload: TInAppNotification,
	): Promise<void> {
		try {
			await this.rmqNotificationClient
				.emit(ERmqPattern.SEND_NOTIFICATION_TO_USERS, payload)
				.toPromise();
		} catch (error) {
			this.logger.error(
				`Failed to send in-app notification: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	private resolveDynamicReceiverField(
		key: string,
		context: Record<string, any>,
	): User[] {
		return jmespath.search(context, key);
	}
}
