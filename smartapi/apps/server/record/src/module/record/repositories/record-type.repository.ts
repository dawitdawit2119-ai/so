import { Injectable } from "@nestjs/common";
import { DataSource, In, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { RecordType } from "@/so/entities/record/record/record-type.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";

@Injectable()
export class RecordTypeRepository {
	constructor(
		@InjectRepository(RecordType)
		private readonly recordTypeRepository: Repository<RecordType>,
		private readonly dataSource: DataSource,
	) {}

	async getRecordTypes(unitId: string, positionTypeKey: string) {
		const unitConfiguration = await this.dataSource
			.getRepository(UnitConfiguration)
			.findOne({
				where: { unitId },
				select: { canCreateDirectRecord: true },
			});

		const excludedKeys: ERecordType[] = [
			ERecordType.NON_SMART_USER,
			ERecordType.EXTERNAL_NON_SMART_USER,
		];

		if (!unitConfiguration?.canCreateDirectRecord) {
			excludedKeys.push(ERecordType.DIRECT);
		}

		if (
			positionTypeKey !== EPositionTypeKey.FINANCE &&
			positionTypeKey !== EPositionTypeKey.FINANCE_EXECUTIVE
		) {
			excludedKeys.push(ERecordType.BANK);
		}

		const [items, count] = await this.recordTypeRepository.findAndCount({
			where: {
				key: Not(In(excludedKeys)),
			},
		});

		return { items, count };
	}
}
