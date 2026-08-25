import { SetMetadata } from "@nestjs/common";
import { ActivityAuditKey } from "../mezgeb.enum";

export type TActivityAuditOptions = {
	objectType: string;
	eventType?: string;
	objectId?: (req: any, resp: any) => string | undefined;
	payload?: (req: any, resp: any) => Record<string, any>;
};

export const ActivityAudit = (opts?: TActivityAuditOptions) =>
	SetMetadata(ActivityAuditKey, opts);
