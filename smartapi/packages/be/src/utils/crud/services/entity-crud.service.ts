import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import type { TEntityCrudRepository } from "../repositories/entity-crud.repository";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken, ERmqPattern } from "../../enums/queue.enum";
import { CreateAuditCommand } from "../../dtos/audit.dto";

@Injectable()
export class TEntityCrudService<T extends { id?: string }> {
	constructor(
		private readonly repository: TEntityCrudRepository<T>,
		// Unused since activity audit moved to the interceptor. Kept because ~81
		// subclasses pass it to super(); dropping it is a separate refactor.
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		protected readonly rmsRMQClient: ClientProxy,
	) {}

	async findAll(query: QueryParamsDto<T>, user?: TCurrentUser) {
		return await this.repository.findAll(query);
	}

	async findOne(id: string, user?: TCurrentUser) {
		return await this.repository.findOne(id);
	}

	async create(itemData: any, user?: TCurrentUser) {
		return await this.repository.create(itemData);
	}

	async update(id: string, itemData, user?: TCurrentUser) {
		const oldItem = await this.repository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}
		return await this.repository.update(id, itemData);
	}

	async delete(id: string, user?: TCurrentUser) {
		const oldItem = await this.repository.findOneWithDeleted(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}
		return await this.repository.delete(id);
	}

	async softDelete(id: string, user?: TCurrentUser) {
		return await this.repository.softDelete(id);
	}

	async findAllArchived(query: QueryParamsDto<T>, user?: TCurrentUser) {
		return await this.repository.findAllArchived(query);
	}

	async restore(id: string, user?: TCurrentUser) {
		return await this.repository.restore(id);
	}

	/**
	 * Legacy: emits to queue `auditing_queue`, which currently has no consumer.
	 * Superseded by @ActivityAudit + the mezgeb interceptor. Two live callers
	 * remain (record.service, theme.service); remove with the queue teardown.
	 */
	protected emitAuditEntries(auditItems: CreateAuditCommand[]) {
		for (const auditItem of auditItems) {
			this.rmsRMQClient.emit(ERmqPattern.SAVE_AUDIT, auditItem);
		}
	}
}
