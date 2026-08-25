import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const ForwardToRecordCollaboratorEventData: SeedNotificationEventDto = {
	id: "b1c2d3e4-f5a6-7890-bcde-1234567890ab",
	key: ENotificationEventKey.FORWARD_TO_RECORD_COLLABORATOR,
	name: { am: "ወደ ተባባሪ መዝገብ ላክ", en: "Forward To Record Collaborator" },

	notificationPlaceholders: [
		{
			id: "d0c7a8d1-81b2-41dc-9fb0-0b388e6cfe2b",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "e1f2a3b4-12c3-45de-8f90-1a2b3c4d5e6f",
			key: {
				am: "{{initiator.employee.user}}",
				en: "{{initiator.employee.user}}",
			},
			name: { am: "የጀመረው ሰራተኛ", en: "Initiator Employee" },
		},
	],

	notificationReceiverFields: [
		{
			id: "6ad6b483-3d5d-4fe4-b71d-881310c3905e",
			key: "collaborators[?user.id != initiator.employee.user.id].user",
			name: { am: "የመዝገብ ተባባሪዎች", en: "Record Collaborators" },
			notificationReceivers: [
				{
					id: "c3aadeb7-f539-4b9c-92b4-c17d21b5b13f",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "456789ab-cdef-0123-4567-89abcdef0123",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ መላክ ቴምፕሌት", en: "Record Forward Template" },
							subject: {
								am: "መዝገብ ተባባሪዎች ተዘልቋል",
								en: "Record Forwarded to Collaborators",
							},
							body: {
								am: "መዝገብ '{{content.0.subject}}' በ{{initiatorName initiatedAs initiatorPosition initiator.employee.user 'am'}} ወደ እርስዎ ተዘልቋል።",
								en: "Record '{{content.0.subject}}' has been forwarded to you by {{initiatorName initiatedAs initiatorPosition initiator.employee.user 'en'}}.",
							},
						},
					],
				},
			],
		},
	],
};
