export enum ERmqQueue {
	SMS_QUEUE = "sms_queue",
	EMAIL_QUEUE = "email_queue",
	AUDIT_QUEUE = "auditing_queue",
	NOTIFICATION_QUEUE = "notification_queue",
}

export enum ERmqPattern {
	SEND_SMS = "send-sms",
	SEND_EMAIL = "send-email",
	SAVE_AUDIT = "save-audit",
	SEND_NOTIFICATION_TO_USERS = "send-notification-to-users",
}

export enum ERmqInjectionToken {
	SMS_SERVICE = "SMS_SERVICE",
	EMAIL_SERVICE = "EMAIL_SERVICE",
	AUDIT_SERVICE = "AUDIT_SERVICE",
	NOTIFICATION_SERVICE = "NOTIFICATION_SERVICE",
}
