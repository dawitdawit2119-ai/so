import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const ReAssignRecordEventData: SeedNotificationEventDto = {
	id: "901556ee-c366-4eff-b074-4e3e2794051d",
	key: ENotificationEventKey.RE_ASSIGN_RECORD,
	name: { am: "መዝገብ ተመድቧል", en: "Record Assigned" },

	notificationPlaceholders: [
		{
			id: "3c3ac189-e8a6-40fc-adfa-4aaa16964e18",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "25a25535-a54d-4cce-a606-980c2eb1f529",
			key: { am: "{{assigner.name.am}}", en: "{{assigner.name.en}}" },
			name: { am: "የመመደቢያው ሰራተኛ", en: "Assigner" },
		},
	],

	notificationReceiverFields: [
		{
			id: "3f82b8c7-f4a0-4422-b6b9-78f6c00142c8",
			key: "incomingInstances[].assignee.employee.user",
			name: { am: "የተመደበው ሰራተኛ", en: "Assigned Employee" },
			notificationReceivers: [
				{
					id: "67c5331b-8d2b-4101-8e20-afde62777fac",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "8be85e0e-8680-4a39-9d98-ace4b4188771",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ መመደቢያ መልእክት",
								en: "Record Reassignment Message",
							},
							subject: {
								am: "አዲስ መዝገብ ተመድቧል",
								en: "A New Record Has Been Reassigned",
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
			id: "8b9c2767-c3ff-47b7-9593-a525f1b5e5e8",
			key: "incomingInstances[?assignee == null].assigneePosition.employeePositions[].employee.user",
			name: { am: "የተመደበው ሰራተኛ", en: "Assigned Position" },
			notificationReceivers: [
				{
					id: "3d645d96-d3da-4b16-be07-97dbb4ba38c7",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "af9cfa01-5a4a-471a-9ec3-c78a5fde206e",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ መመደቢያ መልእክት",
								en: "Record Reassignment Message",
							},
							subject: {
								am: "አዲስ መዝገብ ተመድቧል",
								en: "A New Record Has Been Reassigned",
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
