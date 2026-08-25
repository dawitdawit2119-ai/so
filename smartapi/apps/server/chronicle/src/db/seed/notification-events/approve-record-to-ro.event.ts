import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const ApproveRecordToROEventData: SeedNotificationEventDto = {
	id: "56d0ad5b-34d0-4df8-beae-6c6909b427b6",
	key: ENotificationEventKey.APPROVE_RECORD_TO_RO,
	name: { am: "መዝገብ ተፈቅዷል RO እንዲደርስ", en: "Record Approved to RO" },

	notificationPlaceholders: [
		{
			id: "00f6c149-8bfc-4aad-8027-65dbf4f9ebf8",
			key: { am: "{{content.0.subject}}", en: "{{content.0.subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
	],

	notificationReceiverFields: [
		{
			id: "6b8677ce-9917-47c4-af1c-9ce9c0d26699",
			key: "initiator.employee.user",
			name: { am: "የጀመረው ሰራተኛ", en: "Initiator" },
			notificationReceivers: [
				{
					id: "b9888ce2-95b6-4657-b4bb-bd77c0492bd9",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "529ff1b0-4cbe-4828-8a18-a8b88271b583",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ ተፈቅዷል መልእክት", en: "Record Approved Template" },
							subject: { am: "መዝገብ ተፈቅዷል", en: "Record Approved" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' ተፈቅዷል።",
								en: "Record '{{content.0.subject}}' has been approved.",
							},
						},
					],
				},
			],
		},
		{
			id: "77a9ddd4-a840-43bd-809b-4969f215863a",
			key: "outgoingInstances[].currentStep.employeePositions[].employee.user",
			name: { am: "ያለፉ መላኪዎች", en: "Past Forwarders" },
			notificationReceivers: [
				{
					id: "af6a03fa-1e78-46f4-8d5c-73d6867ff3a4",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "7be6e9a7-9ff0-40f3-8310-9a9ac3d19c18",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ ተፈቅዷል መልእክት", en: "Record Approved Template" },
							subject: { am: "መዝገብ ተፈቅዷል", en: "Record Approved" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' ተፈቅዷል።",
								en: "Record '{{content.0.subject}}' has been approved.",
							},
						},
					],
				},
			],
		},
		{
			id: "a388e795-2360-4513-82dd-fd1b9346d226",
			key: "collaborators[].user",
			name: { am: "ተባባሪዎች", en: "Collaborators" },
			notificationReceivers: [
				{
					id: "0ec23b24-fe89-4b6e-8980-d3d6d3892425",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "e2af62d0-5131-4e94-899f-83df7df4aff5",
							channel: ENotificationChannel.IN_APP,
							name: { am: "መዝገብ ተፈቅዷል መልእክት", en: "Record Approved Template" },
							subject: { am: "መዝገብ ተፈቅዷል", en: "Record Approved" },
							body: {
								am: "መዝገብ '{{content.0.subject}}' ተፈቅዷል።",
								en: "Record '{{content.0.subject}}' has been approved.",
							},
						},
					],
				},
			],
		},
	],

	notificationReceivers: [
		{
			id: "9d0fe31c-db53-446d-a007-24426ac3b7d2",
			positionTypeId: EPositionTypeKey.RECORD_OFFICER,
			sendEmail: false,
			sendInApp: true,
			sendSms: false,
			type: ENotificationReceiverType.POSITION_TYPE,
			notificationTemplates: [
				{
					id: "b9907533-7d77-4e27-9195-25075865d100",
					channel: ENotificationChannel.IN_APP,
					name: { am: "መዝገብ ተፈቅዷል መልእክት", en: "Record Approved Template" },
					subject: { am: "መዝገብ ተፈቅዷል", en: "Record Approved" },
					body: {
						am: "መዝገብ '{{content.0.subject}}' ተፈቅዷል።",
						en: "Record '{{content.0.subject}}' has been approved.",
					},
				},
			],
		},
	],
};
