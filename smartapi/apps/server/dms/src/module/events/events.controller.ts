import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Controller, Get, Sse } from "@nestjs/common";
import type { MessageEvent } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiOperation,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { Observable } from "rxjs";
import { DmsEventsService } from "./events.service";

@Controller({ path: "events", version: "1" })
@ApiTags("Real-time Events")
@ApiBearerAuth()
export class DmsEventsController {
	constructor(private readonly eventsService: DmsEventsService) {}

	@Get("stream")
	@Sse()
	@ApiOperation({
		summary: "Open a real-time SSE stream for DMS events",
		description: [
			"Emits events whenever documents, folders, or collaborators change for the authenticated user.",
			"",
			"**Document events** (payload: `{ documentId }`)",
			"- `document:archived` — a shared document was soft-deleted by its owner",
			"- `document:restored` — a shared document was restored from the archive",
			"- `document:deleted` — a shared document was permanently deleted",
			"- `document:version_updated` — a new version of a shared document was saved or activated",
			"- `document:duplicate` — identical file content already exists in your accessible documents (payload: `{ uploadedDocumentId, duplicateDocumentId }`)",
			"",
			"**Folder events** (payload: `{ folderId }`)",
			"- `folder:renamed` — a shared folder was renamed",
			"- `folder:moved` — a shared folder was moved to a different parent",
			"- `folder:archived` — a shared folder was soft-deleted",
			"- `folder:restored` — a shared folder was restored from the archive",
			"- `folder:deleted` — a shared folder was permanently deleted",
			"",
			"**Collaborator events**",
			"- `collaborator:added` — a document or folder was shared with you (payload: `{ documentId, folderId }`)",
			"- `collaborator:removed` — your access was revoked (payload: `{ documentId, folderId }`)",
			"",
			"**Heartbeat**",
			"- `ping` — sent every 25 s to keep the connection alive (no payload)",
			"",
			"**Note:** standard `EventSource` does not support custom headers.",
			"Use [`@microsoft/fetch-event-source`](https://github.com/Azure/fetch-event-source)",
			"or a `fetch`-based wrapper to attach `Authorization: Bearer <token>`.",
		].join("\n"),
	})
	@ApiResponse({
		status: 200,
		description: "text/event-stream — keep-alive SSE connection",
	})
	stream(@CurrentUser() user: TCurrentUser): Observable<MessageEvent> {
		return this.eventsService.subscribe(user.id);
	}
}
