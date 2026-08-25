import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";

import { NotificationEvent } from "@/so/entities/notification/notification-event.entity";
import { FileType } from "@/so/entities/shared/file-type.entity";
import { seedPositionTypes } from "../../../../iam/src/db/seed/role.seed";

@Injectable()
export class DataSeeder implements Seeder {
	buildFullNotificationEventJson(events: SeedNotificationEventDto[]) {
		return events.map((event) => {
			const eventId = event.id;

			const notificationTemplates: typeof event.notificationTemplates = [
				...(event.notificationTemplates ?? []),
				...(event.notificationReceiverFields ?? []).flatMap((field) =>
					(field.notificationReceivers ?? []).flatMap((receiver) =>
						(receiver.notificationTemplates ?? []).map((template) => ({
							...template,
							notificationEventId: eventId,
							notificationReceiverId: receiver.id,
						})),
					),
				),
				...(event.notificationReceivers ?? []).flatMap((receiver) =>
					(receiver.notificationTemplates ?? []).map((template) => ({
						...template,
						notificationEventId: eventId,
						notificationReceiverId: receiver.id,
					})),
				),
			].map((t) => ({ ...t, notificationEventId: eventId }));

			const notificationPlaceholders = (
				event.notificationPlaceholders ?? []
			).map((ph) => ({
				...ph,
				notificationEventId: eventId,
			}));

			const notificationReceiverFields = [
				...(event.notificationReceiverFields ?? []),
				...(event.notificationReceivers
					?.filter((receiver) => receiver.notificationReceiverField)
					.map((receiver) => receiver.notificationReceiverField) ?? []),
			].map((field) => ({
				...field,
				notificationEventId: eventId,
			}));

			const notificationReceivers = [
				...(event.notificationReceivers?.map((receiver) => ({ ...receiver })) ??
					[]),
				...(event.notificationReceiverFields ?? []).flatMap((field) =>
					(field.notificationReceivers ?? []).map((receiver) => ({
						...receiver,
						notificationReceiverFieldId: field.id,
					})),
				),
			].map((receiver) => ({
				...receiver,
				notificationEventId: eventId,
				positionTypeId: seedPositionTypes.filter(
					(positionType) => positionType.key === receiver.positionTypeId,
				)?.[0]?.id,
			}));

			return {
				event,
				templates: notificationTemplates,
				placeholders: notificationPlaceholders,
				receiverFields: notificationReceiverFields,
				receivers: notificationReceivers,
			};
		});
	}

	public async run(dataSource: DataSource): Promise<void> {
		await dataSource.initialize();

		await dataSource.transaction(async (manager) => {
			// await manager.getRepository(FileType).upsert(seedFileTypes, ["key"]);

			for (const e of this.buildFullNotificationEventJson(
				seedNotificationEvents,
			)) {
				await manager
					.getRepository(NotificationEvent)
					.upsert([e.event], ["id"]);

				await manager
					.getRepository(NotificationPlaceholder)
					.upsert(e.placeholders, ["id"]);

				await manager
					.getRepository(NotificationReceiverField)
					.upsert(e.receiverFields, ["id"]);

				await manager
					.getRepository(NotificationReceiver)
					.upsert(e.receivers, ["id"]);

				await manager
					.getRepository(NotificationTemplate)
					.upsert(e.templates, ["id"]);
			}
		});

		await dataSource.destroy();
	}
}

// Run the seeder
import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";
import { seedFileTypes } from "./file-type.seed";
import { seedNotificationEvents } from "./notification-event.seed";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";
import { NotificationTemplate } from "@/so/entities/notification/notification-template.entity";
import { NotificationPlaceholder } from "@/so/entities/notification/notification-placeholder.entity";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import { NotificationReceiver } from "@/so/entities/notification/notification-receiver.entity";
const dataSource = new DataSource(typeormConfig);
const applicationSeederConstructor: SeederConstructor = DataSeeder;

(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
