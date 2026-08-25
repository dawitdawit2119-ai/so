export type TActivityAudit = {
	eventTimestamp: Date;
	eventType: string;
	objectType: string;
	objectId: string;
	payload: Record<string, any>;
	metadata?: Record<string, any>;
	user?: Record<string, any>;
	organization?: Record<string, any>;
};

export const ActivityAuditRmqClient = "Activity_Audit_Rmq_Client";
export const ActivityAuditRmqQueue = "activity-audit";
export const ActivityAuditRmqPattern = "create-activity-audit";
export const ActivityAuditDeadLetterExchange = "dead_letter_exchange";
export const ActivityAuditActivityAuditDeadLetterExchangeKey =
	"activity-audit.dead";
export const ActivityAuditKey = "activityAudit";
