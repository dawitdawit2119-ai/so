import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const RecordCollaboratorRejectedEventData: SeedNotificationEventDto = {
	id: "d2e3f4a5-b6c7-8901-def2-2345678901cd",
	key: ENotificationEventKey.RECORD_COLLABORATOR_REJECTED,
	name: { am: "ተባባሪ ተቀባይነት አልሰጠም", en: "Record Collaborator Rejected" },

	notificationPlaceholders: [
		{
			id: "f1a2b3c4-5678-90de-f123-3456789012ef",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "503d74fd-1568-4b76-9bbd-07bff06b9228",
			key: { am: "{{collaborator.user}}", en: "{{collaborator.user}}" },
			name: { am: "ተባባሪ ሰራተኛ", en: "Collaborator" },
		},
	],

	notificationReceiverFields: [
		{
			id: "bae32177-ae4b-4bc6-a299-191e737ee901",
			key: "record.initiatedAs=='position' && initiatorPosition.employeePositions[].employee.user || record.initiator.employee.user",
			name: { am: "የጀመረው ሰራተኛ", en: "Initiator" },
			notificationReceivers: [
				{
					id: "d421b15e-2f38-42ed-b1d5-c801c131e371",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "ca07a3c5-6fe7-4647-ace0-72d8cfdde4ef",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ ተቀባይነት አልሰጠም መልእክት",
								en: "Record Rejected Template",
							},
							subject: {
								am: "ተባባሪ ተቀባይነት አልሰጠም",
								en: "Record Rejected by Collaborator",
							},
							body: {
								am: "ተባባሪ '{{collaborator.user}}' ተቀባይነት አልሰጠም ለመዝገብ '{{content.0.subject}}'።",
								en: "Collaborator '{{collaborator.user}}' has rejected record '{{content.0.subject}}'.",
							},
						},
					],
				},
			],
		},
	],
};
