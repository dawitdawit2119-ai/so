import { ENotificationReceiverType } from "@/so/entities/notification/notification-receiver.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";

export const ForwardRecordToParentPositionEventData: SeedNotificationEventDto =
	{
		id: "bf634954-cf51-4210-93b8-5e29db90564c",
		key: ENotificationEventKey.FORWARD_RECORD_TO_PARENT_POSITION,
		name: {
			am: "መዝገብ ወደ ከፍተኛ ቦታ ተላክ",
			en: "Forward Record to Parent Position",
		},

		notificationPlaceholders: [
			{
				id: "bb6c85f9-e55b-4ce3-be67-c5f9ed740f8f",
				key: {
					am: "{{content.0.subject}}",
					en: "{{record.content.0.subject}}",
				},
				name: { am: "የመዝገብ ጉዳይ", en: "Record Subject" },
			},
			{
				id: "7fbaa931-b8b2-4465-adb6-510b39012b87",
				key: { am: "{{forwarder.name.am}}", en: "{{forwarder.name.en}}" },
				name: { am: "የመላኪው ሰራተኛ", en: "Forwarder" },
			},
			{
				id: "b7263ca1-9d30-4335-8e45-f9dc6ba06a7b",
				key: { am: "{{forwardTo.name.am}}", en: "{{forwardTo.name.am}}" },
				name: { am: "ወደ ተላከ ሰራተኛ", en: "Forwarded To User" },
			},
		],

		notificationReceiverFields: [
			{
				id: "53919e30-f9aa-4411-92dc-1a12784a365f",
				key: "outgoingInstances | length(@) > `0` && initiator.employee.user || ''",
				name: { am: "የጀመረው ሰራተኛ", en: "Initiator" },
				notificationReceivers: [
					{
						id: "a6bab6c6-6f96-4e14-b48f-4cb1778d979a",
						sendEmail: false,
						sendInApp: true,
						sendSms: false,
						type: ENotificationReceiverType.RECEIVER_FIELD,
						notificationTemplates: [
							{
								id: "27b23362-94cd-4be0-b402-cb1fb370630f",
								channel: ENotificationChannel.IN_APP,
								name: { am: "መዝገብ ተላክ መልእክት", en: "Record Forwarded Template" },
								subject: {
									am: "መዝገብ ተላክ",
									en: "Record Forwarded to Parent Position",
								},
								body: {
									am: "ተቀባይ '{{forwarder.name.am}}' ለመዝገብ '{{content.0.subject}}' ወደ '{{forwardTo.name.am}}' ተላክ።",
									en: "Forwarder '{{forwarder.name.en}}' has forwarded record '{{content.0.subject}}' to '{{forwardTo.name.en}}'.",
								},
							},
						],
					},
				],
			},
			{
				id: "e56f94f0-118c-4969-9cf6-85165137b939",
				key: "outgoingInstances[].currentStep.employeePositions[].employee.user",
				name: { am: "ያለፉ መላኪዎች", en: "Past Forwarders" },
				notificationReceivers: [
					{
						id: "89f1718e-c423-4d68-ad8e-759ab813418a",
						sendEmail: false,
						sendInApp: true,
						sendSms: false,
						type: ENotificationReceiverType.RECEIVER_FIELD,
						notificationTemplates: [
							{
								id: "e8328ef1-b04a-4b18-bf04-27d882f64c9b",
								channel: ENotificationChannel.IN_APP,
								name: { am: "መዝገብ ተላክ መልእክት", en: "Record Forwarded Template" },
								subject: {
									am: "መዝገብ ተላክ",
									en: "Record Forwarded to Parent Position",
								},
								body: {
									am: "ተቀባይ '{{forwarder.name.am}}' ለመዝገብ '{{content.0.subject}}' ወደ '{{forwardTo.name.am}}' ተላክ።",
									en: "Forwarder '{{forwarder.name.en}}' has forwarded record '{{content.0.subject}}' to '{{forwardTo.name.en}}'.",
								},
							},
						],
					},
				],
			},
			{
				id: "6895019c-230a-4c74-9f69-4390ce15a8db",
				key: "collaborators[].user",
				name: { am: "ተባባሪዎች", en: "Collaborators" },
				notificationReceivers: [
					{
						id: "56789abc-def0-1234-5678-9abcdef01235",
						sendEmail: false,
						sendInApp: true,
						sendSms: false,
						type: ENotificationReceiverType.RECEIVER_FIELD,
						notificationTemplates: [
							{
								id: "2da0fef7-460f-441e-82e8-f3d40d27c0f6",
								channel: ENotificationChannel.IN_APP,
								name: { am: "መዝገብ ተላክ መልእክት", en: "Record Forwarded Template" },
								subject: {
									am: "መዝገብ ተላክ",
									en: "Record Forwarded to Parent Position",
								},
								body: {
									am: "ተቀባይ '{{forwarder.name.am}}' ለመዝገብ '{{content.0.subject}}' ወደ '{{forwardTo.name.am}}' ተላክ።",
									en: "Forwarder '{{forwarder.name.en}}' has forwarded record '{{content.0.subject}}' to '{{forwardTo.name.en}}'.",
								},
							},
						],
					},
				],
			},
			{
				id: "31e21d19-ac29-4bd9-a447-c841c5c826ce",
				key: "forwardTo.parentPosition.employeePositions[].employee.user",
				name: { am: "የመዝገብ ተቀባይ", en: "Receiver User or Position" },
				notificationReceivers: [
					{
						id: "b586c323-4649-4c8f-b097-445caf7cafc7",
						sendEmail: false,
						sendInApp: true,
						sendSms: false,
						type: ENotificationReceiverType.RECEIVER_FIELD,
						notificationTemplates: [
							{
								id: "de7ac6c6-d0d9-409b-a82d-9a2fbbabca3c",
								channel: ENotificationChannel.IN_APP,
								name: { am: "መዝገብ ተላክ መልእክት", en: "Record Forwarded Template" },
								subject: {
									am: "መዝገብ ተላክ",
									en: "Record Forwarded to Parent Position",
								},
								body: {
									am: "ተቀባይ '{{forwardTo.name.am}}' ለመዝገብ '{{content.0.subject}}' ወደ ተላከ ሰራተኛ ወይም ቦታ ተላክ።",
									en: "Receiver '{{forwardTo.name.en}}' has received record '{{content.0.subject}}'.",
								},
							},
						],
					},
				],
			},
		],
	};
