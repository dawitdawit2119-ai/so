import { SeedNotificationEventDto } from "src/module/notification/dtos/notification-event.dto";
import { ForwardToRecordCollaboratorEventData } from "./notification-events/forward-record-collaborator.event";
import { DispatchedByROEventData } from "./notification-events/dispatched_by_ro.event";
import { ApproveRecordToROEventData } from "./notification-events/approve-record-to-ro.event";
import { ForwardRecordToParentPositionEventData } from "./notification-events/forward-record-to-parent-position.event";
import { RecordCollaboratorRejectedEventData } from "./notification-events/record-collaborator-rejected.event";
import { RecordCollaboratorSignedEventData } from "./notification-events/record-collaborator-signed.event";
import { RejectRecordToROEventData } from "./notification-events/reject-record-to-ro.event";
import { AssignRecordEventData } from "./notification-events/assign-record.event";
import { ReAssignRecordEventData } from "./notification-events/re-assign-record.event";
import { ResponseAssignRecordEventData } from "./notification-events/response-assign-record.event";

export const seedNotificationEvents: SeedNotificationEventDto[] = [
	ForwardToRecordCollaboratorEventData,
	ApproveRecordToROEventData,
	DispatchedByROEventData,
	ForwardRecordToParentPositionEventData,
	RecordCollaboratorRejectedEventData,
	RecordCollaboratorSignedEventData,
	RejectRecordToROEventData,
	AssignRecordEventData,
	ReAssignRecordEventData,
	ResponseAssignRecordEventData,
];
