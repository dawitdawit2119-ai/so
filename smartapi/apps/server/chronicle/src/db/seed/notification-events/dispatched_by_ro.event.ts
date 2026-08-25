import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const DispatchedByROEventData: SeedNotificationEventDto = {
	id: "a1b2c3d4-e5f6-7890-abcd-1234567890ef",
	key: ENotificationEventKey.DISPATCHED_BY_RO,
	name: {
		am: "መዝገብ ተመድቧል",
		en: "Record External",
	},
	notificationPlaceholders: [
		{
			id: "b2c3d4e5-f6a7-8901-bcde-2345678901fa",
			key: { am: "{{subject}}", en: "{{subject}}" },
			name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
		},
		{
			id: "c3d4e5f6-a7b8-9012-cdef-3456789012ab",
			key: { am: "{{receiver.name}}", en: "{{receiver.name}}" },
			name: { am: "ተቀባይ 2", en: "Receiver" },
		},
	],
	notificationReceiverFields: [
		{
			id: "e5f6a7b8-c9d0-1234-ef01-5678901234cd",
			key: "content[0].receiverEmployees[].employeePosition.employee.user",
			name: { am: "የተቀባይ ሰራተኞች 1", en: "Receiver Employees" },
			notificationReceivers: [
				{
					id: "b157b1ff-ca51-43f2-9fb0-454b3b390651",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "c736719a-fc0f-40ce-904b-e38fcfd59c9d",
							channel: ENotificationChannel.ALL,
							name: {
								am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት",
								en: "Admin Record Assignment Template",
							},
							subject: {
								am: "መዝገብ '{{subject}}' ተመድቧል የተቀባይ ሰራተኞች",
								en: "Record '{{subject}}' has been external የተቀባይ ሰራተኞች",
							},
							body: {
								am: "መዝገብ '{{subject}}' ተመድቧል።",
								en: "Record '{{subject}}' has been external.",
							},
						},
					],
				},
			],
		},
		{
			id: "f6a7b8c9-d0e1-2345-f012-6789012345de",
			key: "content[0].receiverPositions[].position.employeePositions[].employee.user",
			name: { am: "ተቀባይ ቦታዎች", en: "Receiver Positions" },
			notificationReceivers: [
				{
					id: "4f9b77d5-0ba7-4c59-8490-156ce643c6a9",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "456789ab-cdef-0123-4567-89abcdef0124",
							channel: ENotificationChannel.ALL,
							name: {
								am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 3",
								en: "Admin Record Assignment Template",
							},
							subject: {
								am: "መዝገብ '{{subject}}' ተመድቧል ተቀባይ ቦታዎች",
								en: "Record '{{subject}}' has been external ተቀባይ ቦታዎች",
							},
							body: {
								am: "መዝገብ '{{subject}}' ተመድቧል።",
								en: "Record '{{subject}}' has been external.",
							},
						},
					],
				},
			],
		},
		{
			id: "01a2b3c4-d5e6-7890-1a2b-3c4d5e6f7890",
			key: "content[0].ccs[].employeePosition.employee.user",
			name: { am: "ኮፒ ተቀባዮች (CC)", en: "CC Receivers" },
			notificationReceivers: [
				{
					id: "3456789a-bcde-f012-3456-789abcdef012",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "456789ab-cdef-0123-4567-89abcdef0125",
							channel: ENotificationChannel.ALL,
							name: {
								am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 4",
								en: "Admin Record Assignment Template",
							},
							subject: {
								am: "መዝገብ '{{subject}}' ተመድቧል ኮፒ ተቀባዮች (CC)",
								en: "Record '{{subject}}' has been external ኮፒ ተቀባዮች (CC)",
							},
							body: {
								am: "መዝገብ '{{subject}}' ተመድቧል።",
								en: "Record '{{subject}}' has been external.",
							},
						},
					],
				},
			],
		},
		{
			id: "01a2b3c4-d5e6-7890-1a2b-3c4d5e6f7891",
			key: "collaborators[].user",
			name: { am: "ኮፒ ተቀባዮች (Collaborators) 4", en: "Collaborators" },
			notificationReceivers: [
				{
					id: "3456789a-bcde-f012-3456-789abcdef013",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "456789ab-cdef-0123-4567-89abcdef0129",
							channel: ENotificationChannel.ALL,
							name: {
								am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 5",
								en: "Admin Record Assignment Template",
							},
							subject: {
								am: "መዝገብ '{{subject}}' ተመድቧል ኮፒ ተቀባዮች (CC) Collaborators",
								en: "Record '{{subject}}' has been external ኮፒ ተቀባዮች (CC) Collaborators",
							},
							body: {
								am: "መዝገብ '{{subject}}' ተመድቧል።",
								en: "Record '{{subject}}' has been external.",
							},
						},
					],
				},
			],
		},
		{
			id: "01a2b3c4-d5e6-7890-1a2b-3c4d5e6f7892",
			key: "initiator.employee.user",
			name: { am: "Initiator 5", en: "INitiator" },
			notificationReceivers: [
				{
					id: "3456789a-bcde-f012-3456-789abcdef014",
					sendEmail: false,
					sendInApp: true,
					sendSms: false,
					type: ENotificationReceiverType.RECEIVER_FIELD,
					notificationTemplates: [
						{
							id: "456789ab-cdef-0123-4567-89abcdef0130",
							channel: ENotificationChannel.ALL,
							name: {
								am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 6",
								en: "Admin Record Assignment Template",
							},
							subject: {
								am: "መዝገብ '{{subject}}' ተመድቧል Initiator",
								en: "Record '{{subject}}' has been external Initiator",
							},
							body: {
								am: "መዝገብ '{{subject}}' ተመድቧል።",
								en: "Record '{{subject}}' has been external.",
							},
						},
					],
				},
			],
		},
	],
	notificationReceivers: [
		{
			id: "1023e3f4-58dd-489b-89e3-63b0d5683efa",
			positionTypeId: EPositionTypeKey.RECORD_OFFICER,
			sendEmail: false,
			sendInApp: true,
			sendSms: false,
			type: ENotificationReceiverType.POSITION_TYPE,
			unitIdKey: "content[0].ccs[?type=='external'].unitId",
			notificationTemplates: [
				{
					id: "456789ab-cdef-0123-4567-89abcdef0126",
					channel: ENotificationChannel.ALL,
					name: {
						am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 7",
						en: "Admin Record Assignment Template",
					},
					subject: {
						am: "መዝገብ '{{subject}}' ተመድቧል External Unit",
						en: "Record '{{subject}}' has been external External Unit",
					},
					body: {
						am: "መዝገብ '{{subject}}' ተመድቧል።",
						en: "Record '{{subject}}' has been external.",
					},
				},
			],
		},
		{
			id: "079ff966-8027-4f0f-80b2-8df303462a81",
			positionTypeId: EPositionTypeKey.RECORD_OFFICER,
			sendEmail: false,
			sendInApp: true,
			sendSms: false,
			type: ENotificationReceiverType.POSITION_TYPE,
			unitIdKey: "receivingUnits[?unitId != @.unitId]",
			notificationTemplates: [
				{
					id: "456789ab-cdef-0123-4567-89abcdef0127",
					channel: ENotificationChannel.ALL,
					name: {
						am: "የአስተዳዳሪ መዝገብ መመደቢያ ቴምፕሌት 8",
						en: "Admin Record Assignment Template",
					},
					subject: {
						am: "መዝገብ '{{subject}}' ተመድቧል Receiver Unit",
						en: "Record '{{subject}}' has been external Receiver Unit",
					},
					body: {
						am: "መዝገብ '{{subject}}' ተመድቧል።",
						en: "Record '{{subject}}' has been external.",
					},
				},
			],
		},
	],
};
