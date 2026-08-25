import { SetMetadata } from "@nestjs/common";

export const IGNORE_AUDIT_LOGGER = "ignoreAuditLogger";
export const IgnoreLoggerAudit = () => SetMetadata(IGNORE_AUDIT_LOGGER, true);
