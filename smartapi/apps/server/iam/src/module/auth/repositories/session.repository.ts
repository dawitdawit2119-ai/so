import { Injectable } from "@nestjs/common";
import { DataSource, In, MoreThanOrEqual } from "typeorm";
import { InjectDataSource } from "@nestjs/typeorm";
import { Session } from "@/so/entities/iam/user/session.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ESessionStatus } from "@/so/utils/enums/user.enum";

@Injectable()
export class SessionRepository {
	constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

	async getMySessions(user: TCurrentUser, query: QueryParamsDto<Session>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		return await this.dataSource.getRepository(Session).findAndCount({
			where: {
				userId: user.id,
				status: ESessionStatus.ACTIVE,
				expiryTime: MoreThanOrEqual(new Date()),
			},
			select: {
				id: true,
				createdAt: true,
				device: true,
				email: true,
				expiryTime: true,
				refreshCount: true,
				status: true,
			},
			...options,
		});
	}

	async revokeSession(sessionId: string, user: TCurrentUser) {
		const sessionRepo = this.dataSource.getRepository(Session);
		await sessionRepo.update(
			{ id: sessionId, userId: user.id },
			{ status: ESessionStatus.TERMINATED },
		);
	}

	async bulkRevokeSessions(sessionIds: string[], user: TCurrentUser) {
		const sessionRepo = this.dataSource.getRepository(Session);
		await sessionRepo.update(
			{
				id: In(sessionIds),
				userId: user.id,
			},
			{
				status: ESessionStatus.TERMINATED,
			},
		);
	}
}
