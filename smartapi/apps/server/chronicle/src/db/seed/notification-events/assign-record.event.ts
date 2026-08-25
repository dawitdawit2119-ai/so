import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const AssignRecordEventData: SeedNotificationEventDto = {
	id: "7926f01d-741e-4df0-a1dc-b3418413f1bd",
	key: ENotificationEventKey.ASSIGN_RECORD,
	name: { am: "መዝገብ ተመድቧል", en: "Record Assigned" },

	notificationPlaceholders: [
		{
			id: "83cb72cb-bb58-4a77-90e1-6f1b773983b9",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "8483e989-4678-4fe8-b2ae-d08acf9c07bb",
			key: { am: "{{assigner.name.am}}", en: "{{assigner.name.en}}" },
			name: { am: "የመመደቢያው ሰራተኛ", en: "Assigner" },
		},
	],

	notificationReceiverFields: [
		{
			id: "d96cb0ac-a329-430f-831a-2054043a2fdc",
			key: "incomingInstances[].assignee.employee.user",
			name: { am: "የተመደበው ሰራተኛ", en: "Assigned Employee" },
			notificationReceivers: [
				{
					id: "75276252-dc29-4831-bf84-afb242f5249e",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "08599e03-1358-4eee-986f-e0fd3e9ff71b",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ መመደቢያ መልእክት", en: "Record Assignment Message" },
							subject: {
								am: "አዲስ መዝገብ ተመድቧል",
								en: "A New Record Has Been Assigned",
							},
							body: {
								am: "ሰራተኛ '{{assigner.name.am}}' መዝገብ '{{content.0.subject}}'  መድቧል።",
								en: "Employee '{{assigner.name.en}}' has assigned record '{{content.0.subject}}''.",
							},
						},
					],
				},
			],
		},
		{
			id: "c8ab4395-17d3-464d-ae08-1fbafc30de59",
			key: "incomingInstances[?assignee == null].assigneePosition.employeePositions[].employee.user",
			name: { am: "የተመደበው ሰራተኛ", en: "Assigned Position" },
			notificationReceivers: [
				{
					id: "dfb349d2-b5d8-4029-a961-80f31161bb37",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "c0a6e671-23fd-4c9c-a906-cfcedd0b4395",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ መመደቢያ መልእክት", en: "Record Assignment Message" },
							subject: {
								am: "አዲስ መዝገብ ተመድቧል",
								en: "A New Record Has Been Assigned",
							},
							body: {
								am: "ሰራተኛ '{{assigner.name.am}}' መዝገብ '{{content.0.subject}}' መድቧል።",
								en: "Employee '{{assigner.name.en}}' has assigned record '{{content.0.subject}}'.",
							},
						},
					],
				},
			],
		},
	],
};
