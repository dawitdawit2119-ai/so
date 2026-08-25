import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const ResponseAssignRecordEventData: SeedNotificationEventDto = {
	id: "85870dc2-8121-4b59-a5ff-25d9e8f32134",
	key: ENotificationEventKey.RESPONSE_ASSIGN_RECORD,
	name: { am: "መዝገብ ተመድቧል", en: "Accept Record Assigned" },

	notificationPlaceholders: [
		{
			id: "841825e6-a26b-41e6-bced-4aa54c752f79",
			key: {
				am: "{{record.content.0.subject}}",
				en: "{{record.content.0.subject}}",
			},
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "9e6e2c1b-13d7-4995-b18e-183f1a434f0d",
			key: { am: "{{responder.name.am}}", en: "{{responder.name.en}}" },
			name: { am: "የመመደቢያው ሰራተኛ", en: "Responder" },
		},
	],

	notificationReceiverFields: [
		{
			id: "1025d8ac-50f0-4306-824a-c682a5a49e52",
			key: "assigner.employee.user",
			name: { am: "የተመደበው ሰራተኛ", en: "Assigner Employee" },
			notificationReceivers: [
				{
					id: "b33219ff-4e74-4741-9209-90eed67186b0",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "df711f78-ee75-40e5-b5a0-c00f398949c7",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ መመደቢያ መልእክት", en: "Record Assignment Respond" },
							subject: { am: "አዲስ መዝገብ ተመድቧል", en: "Assign Record Responder" },
							body: {
								am: "ሰራተኛ '{{responder.name.am}}' መዝገብ '{{record.content.0.subject}}'  መድቧል።",
								en: "Employee '{{responder.name.en}}' has {{status}} record '{{record.content.0.subject}}''.",
							},
						},
					],
				},
			],
		},
	],
};
