import { Injectable } from "@nestjs/common";
import type { MessageEvent } from "@nestjs/common";
import { Observable, Subject, interval, merge } from "rxjs";
import { finalize, map } from "rxjs/operators";

@Injectable()
export class DmsEventsService {
	// One Subject per active connection; a user may have multiple open tabs.
	private readonly subjects = new Map<string, Subject<MessageEvent>[]>();

	subscribe(userId: string): Observable<MessageEvent> {
		const subject = new Subject<MessageEvent>();

		const existing = this.subjects.get(userId) ?? [];
		this.subjects.set(userId, [...existing, subject]);

		// Keep the connection alive and let clients detect stale connections.
		const heartbeat$ = interval(25_000).pipe(
			map(() => ({ type: "ping", data: "" }) as MessageEvent),
		);

		return merge(subject.asObservable(), heartbeat$).pipe(
			finalize(() => this.removeSubject(userId, subject)),
		);
	}

	emit(userId: string, event: string, data: unknown): void {
		const subjects = this.subjects.get(userId) ?? [];
		const message: MessageEvent = {
			type: event,
			data: data as string | object,
		};
		for (const sub of subjects) {
			if (!sub.closed) sub.next(message);
		}
	}

	broadcast(userIds: string[], event: string, data: unknown): void {
		for (const userId of userIds) {
			this.emit(userId, event, data);
		}
	}

	private removeSubject(userId: string, subject: Subject<MessageEvent>): void {
		const subs = this.subjects.get(userId) ?? [];
		const remaining = subs.filter((s) => s !== subject);
		if (remaining.length === 0) {
			this.subjects.delete(userId);
		} else {
			this.subjects.set(userId, remaining);
		}
	}
}
