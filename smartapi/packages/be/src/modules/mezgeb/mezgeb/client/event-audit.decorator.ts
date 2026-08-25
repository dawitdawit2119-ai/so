import { SetMetadata } from "@nestjs/common";

export const AUDIT_RMQ_EVENT = "AuditRmqEvent";
export const AuditRmqEvent = () => SetMetadata(AUDIT_RMQ_EVENT, true);
