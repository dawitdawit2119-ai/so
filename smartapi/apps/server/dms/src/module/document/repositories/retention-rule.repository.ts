import { RetentionRule } from "@/so/entities/dms/retention.entity";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

@Injectable()
export class RetentionRuleRepository extends TEntityCrudRepository<RetentionRule> {
	constructor(
		@InjectRepository(RetentionRule)
		private readonly retentionRuleRepo: Repository<RetentionRule>,
	) {
		super(retentionRuleRepo);
	}

	async getRuleForDocumentType(
		documentType: EDocumentType,
		organizationId: string,
	): Promise<RetentionRule | null> {
		return await this.retentionRuleRepo.findOne({
			where: {
				documentType,
				organizationId,
			},
			select: {
				id: true,
				periodValue: true,
				periodUnit: true,
			},
		});
	}

	async getBulkRuleForDocumentType(
		documentTypes: EDocumentType[],
		organizationId: string,
	): Promise<RetentionRule[] | []> {
		return await this.retentionRuleRepo.find({
			where: {
				documentType: In(documentTypes),
				organizationId,
			},
			select: {
				id: true,
				periodValue: true,
				periodUnit: true,
				documentType: true,
			},
		});
	}
}
