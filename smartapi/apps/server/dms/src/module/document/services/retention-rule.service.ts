import {
	ERetentionPeriodUnit,
	RetentionRule,
} from "@/so/entities/dms/retention.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import {
	BadRequestException,
	Inject,
	Injectable,
	Logger,
} from "@nestjs/common";
import { DmsErrors } from "src/util/dms-errors";
import { ClientProxy } from "@nestjs/microservices";
import { DocumentRepository } from "../repositories/document.repository";
import { RetentionRuleRepository } from "../repositories/retention-rule.repository";

@Injectable()
export class RetentionRuleService extends TEntityCrudService<RetentionRule> {
	private readonly logger = new Logger(RetentionRuleService.name);

	constructor(
		private readonly retentionRuleRepository: RetentionRuleRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly documentRepository: DocumentRepository,
	) {
		super(retentionRuleRepository, rmsRMQClient);
	}

	async removeExpiredDocuments() {
		const CHUNK = 500;
		let deleted = 0;

		// Process in chunks to avoid building a single unbounded IN (...) clause that
		// could lock the table or time-out on large datasets.
		while (true) {
			const expired = await this.documentRepository.getExpiredDocuments(
				new Date(),
				CHUNK,
			);
			if (expired.length === 0) break;

			const ids = expired.map((d) => d.id);
			await this.documentRepository.deleteExpiredDocuments(ids);
			deleted += ids.length;

			if (ids.length < CHUNK) break; // last page — no need for another round-trip
		}

		if (deleted > 0) {
			this.logger.log(
				`Retention: permanently deleted ${deleted} expired document(s)`,
			);
		}
	}

	calculateRetentionDate(startDate: Date, rule: RetentionRule): Date {
		const expiration = new Date(startDate);

		switch (rule.periodUnit) {
			case ERetentionPeriodUnit.YEARS:
				expiration.setFullYear(expiration.getFullYear() + rule.periodValue);
				break;

			case ERetentionPeriodUnit.MONTHS:
				expiration.setMonth(expiration.getMonth() + rule.periodValue);
				break;

			case ERetentionPeriodUnit.DAYS:
				expiration.setDate(expiration.getDate() + rule.periodValue);
				break;

			default:
				throw new BadRequestException(DmsErrors.RETENTION_INVALID_PERIOD);
		}

		return expiration;
	}
}
