import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const RecordCollaboratorSignedEventData: SeedNotificationEventDto = {
	id: "c1d2e3f4-a5b6-7890-cdef-1234567890bc",
	key: ENotificationEventKey.RECORD_COLLABORATOR_SIGNED,
	name: { am: "ተባባሪ ስም አስፈረሰ", en: "Record Collaborator Signed" },

	notificationPlaceholders: [
		{
			id: "d1e2f3a4-5678-90ab-cdef-2345678901cd",
			key: {
				am: "{{record.content.0.subject}}",
				en: "{{record.content.0.subject}}",
			},
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "e2f3a4b5-6789-01cd-ef12-3456789012de",
			key: { am: "{{user.name.am}}", en: "{{user.name.en}}" },
			name: { am: "ተባባሪ ሰራተኛ", en: "Collaborator" },
		},
	],

	notificationReceiverFields: [
		{
			id: "19b00b92-ae9d-4f45-b42f-89ede75141bb",
			key: "record.initiatedAs=='position' && initiatorPosition.employeePositions[].employee.user || record.initiator.employee.user",
			name: { am: "የጀመረው ሰራተኛ", en: "Initiator" },
			notificationReceivers: [
				{
					id: "23456789-abcd-ef01-2345-6789abcdef01",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "56789abc-def0-1234-5678-9abcdef01234",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ ስም አስፈረሰ መልእክት", en: "Record Signed Template" },
							subject: {
								am: "ተባባሪ ስም አስፈረሰ",
								en: "Record Signed by Collaborator",
							},
							body: {
								am: "ተባባሪ '{{user.name.am}}' ስም አስፈረሰ ለመዝገብ '{{record.content.0.subject}}'።",
								en: "Collaborator '{{user.name.en}}' has signed record '{{record.content.0.subject}}'.",
							},
						},
					],
				},
			],
		},
	],
};
