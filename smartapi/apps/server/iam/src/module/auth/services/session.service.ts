import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { BadRequestException, Injectable } from "@nestjs/common";
import { SessionRepository } from "../repositories/session.repository";
import { BulkRevokeSessionsDto } from "../dtos/session.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Session } from "@/so/entities/iam/user/session.entity";

@Injectable()
export class SessionService {
	constructor(private readonly sessionRepo: SessionRepository) {}

	async getMySessions(user: TCurrentUser, query: QueryParamsDto<Session>) {
		return await this.sessionRepo.getMySessions(user, query);
	}
	async revokeSession(sessionId: string, user: TCurrentUser) {
		return await this.sessionRepo.revokeSession(sessionId, user);
	}

	async bulkRevokeSessions(payload: BulkRevokeSessionsDto, user: TCurrentUser) {
		const { sessionIds } = payload;
		if (!sessionIds || sessionIds.length === 0) {
			throw new BadRequestException("no_session_ids_provided");
		}
		return await this.sessionRepo.bulkRevokeSessions(sessionIds, user);
	}
}
