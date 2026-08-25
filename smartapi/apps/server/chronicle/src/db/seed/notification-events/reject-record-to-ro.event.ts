import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const RejectRecordToROEventData: SeedNotificationEventDto = {
	id: "f1e2d3c4-b5a6-7890-abcd-3456789012ef",
	key: ENotificationEventKey.REJECT_RECORD_TO_RO,
	name: { am: "መዝገብ አልተፈቀደም RO", en: "Record Rejected to RO" },

	notificationPlaceholders: [
		{
			id: "fcd69119-ece4-4a70-9555-81a087512635",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
	],

	notificationReceiverFields: [
		{
			id: "e171f483-dfc5-476b-a89d-8c043855c4fc",
			key: "initiator.employee.user",
			name: { am: "የጀመረው ሰራተኛ", en: "Initiator" },
			notificationReceivers: [
				{
					id: "cdd4df36-9ddb-4eca-a0c0-ee071a6e380f",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "1d0a1043-ac7c-494d-9d5a-7b0dabd606a7",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ አልተፈቀደም መልእክት",
								en: "Record Rejected Template",
							},
							subject: { am: "መዝገብ አልተፈቀደም", en: "Record Rejected" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' አልተፈቀደም።",
								en: "Record '{{content.0.subject}}' has been rejected.",
							},
						},
					],
				},
			],
		},
		{
			id: "e549b933-f304-40a7-894f-89c3f9d32b55",
			key: "outgoingInstances[].currentStep.employeePositions[].employee.user",
			name: { am: "ያለፉ መላኪዎች", en: "Past Forwarders" },
			notificationReceivers: [
				{
					id: "173b639c-ba65-4649-bbe8-15346e25c962",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "8665ca3d-5b8a-48c1-9f22-d7cf64383e6e",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ አልተፈቀደም መልእክት",
								en: "Record Rejected Template",
							},
							subject: { am: "መዝገብ አልተፈቀደም", en: "Record Rejected" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' አልተፈቀደም።",
								en: "Record '{{content.0.subject}}' has been rejected.",
							},
						},
					],
				},
			],
		},
		{
			id: "5c2a706a-afae-47e6-9a8c-2dd14e20ef55",
			key: "collaborators[].user",
			name: { am: "ተባባሪዎች", en: "Collaborators" },
			notificationReceivers: [
				{
					id: "25a22b5a-414b-42a2-adea-1c8f5e646fe7",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "2dc4f951-6913-45bd-9a61-3061ee39714e",
							channel: ENotificationChannel.IN_APP,
							name: {
								am: "መዝገብ አልተፈቀደም መልእክት",
								en: "Record Rejected Template",
							},
							subject: { am: "መዝገብ አልተፈቀደም", en: "Record Rejected" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' አልተፈቀደም።",
								en: "Record '{{content.0.subject}}' has been rejected.",
							},
						},
					],
				},
			],
		},
	],
};
