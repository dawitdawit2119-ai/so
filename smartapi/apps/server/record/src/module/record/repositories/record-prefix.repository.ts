import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { RecordPrefixQueryParamDto } from "../dtos/record-prefix.dto";
import { convertToEthiopianDate } from "@/so/utils/date-convertor";

export type RecordPrefixListItem = Omit<RecordPrefix, "recordSequences"> & {
	sequenceId: string | null;
};

@Injectable()
export class RecordPrefixRepository extends TExtraCrudRepository<RecordPrefix> {
	constructor(
		@InjectRepository(RecordPrefix)
		private readonly recordPrefixRepository: Repository<RecordPrefix>,
	) {
		super(recordPrefixRepository, "unitId");
	}

	async findAllWithKey(
		unitId: string,
		isForCC?: boolean,
		recordTypeKey?: ERecordType,
		query?: RecordPrefixQueryParamDto,
	): Promise<{ count: number; items: RecordPrefix[] }> {
		const [currentYear] = await convertToEthiopianDate(Date.now());

		const itemsQb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.leftJoinAndSelect(
				"prefix.recordSequences",
				"recordSequence",
				recordTypeKey
					? "recordSequence.year = :currentYear AND recordSequence.unitId = :unitId AND recordSequence.recordSequenceType = :recordTypeKey"
					: "recordSequence.year = :currentYear AND recordSequence.unitId = :unitId",
				{
					currentYear,
					unitId,
					...(recordTypeKey ? { recordTypeKey } : {}),
				},
			)
			.where("prefix.unitId = :unitId", { unitId })
			.andWhere("prefix.positionId IS NULL");

		if (recordTypeKey) {
			itemsQb.andWhere("prefix.recordTypeKey = :recordTypeKey", {
				recordTypeKey,
			});
		}
		if (isForCC) {
			itemsQb.andWhere("prefix.isForCC = :isForCC", { isForCC });
		}

		if (query?.order !== undefined) {
			for (const [field, direction] of Object.entries(query.order)) {
				const dir =
					typeof direction === "string"
						? direction.toUpperCase() === "DESC"
							? "DESC"
							: "ASC"
						: (direction as { direction: "ASC" | "DESC" }).direction;
				itemsQb.addOrderBy(`prefix.${field}`, dir);
			}
		}
		if (query?.skip !== undefined) {
			itemsQb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			itemsQb.take(query.take);
		}

		const countQb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.where("prefix.unitId = :unitId", { unitId })
			.andWhere("prefix.positionId IS NULL");

		if (recordTypeKey) {
			countQb.andWhere("prefix.recordTypeKey = :recordTypeKey", {
				recordTypeKey,
			});
		}
		if (isForCC !== undefined) {
			countQb.andWhere("prefix.isForCC = :isForCC", { isForCC });
		}

		const [items, count] = await Promise.all([
			itemsQb.getMany(),
			countQb.getCount(),
		]);

		return {
			count,
			items,
		};
	}

	async findAllWithTags(
		unitId: string,
		recordTagId: string,
		query?: RecordPrefixQueryParamDto,
	): Promise<{ count: number; items: RecordPrefix[] }> {
		const [currentYear] = await convertToEthiopianDate(Date.now());

		const itemsQb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.leftJoinAndSelect(
				"prefix.recordSequences",
				"recordSequence",
				"recordSequence.year = :currentYear AND recordSequence.unitId = :unitId",
				{ currentYear, unitId },
			)
			.where("prefix.unitId = :unitId", { unitId })
			.andWhere("prefix.recordTagId = :recordTagId", { recordTagId });

		if (query?.order !== undefined) {
			for (const [field, direction] of Object.entries(query.order)) {
				const dir =
					typeof direction === "string"
						? direction.toUpperCase() === "DESC"
							? "DESC"
							: "ASC"
						: (direction as { direction: "ASC" | "DESC" }).direction;
				itemsQb.addOrderBy(`prefix.${field}`, dir);
			}
		}
		if (query?.skip !== undefined) {
			itemsQb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			itemsQb.take(query.take);
		}

		const countQb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.where("prefix.unitId = :unitId", { unitId })
			.andWhere("prefix.recordTagId = :recordTagId", { recordTagId });

		const [items, count] = await Promise.all([
			itemsQb.getMany(),
			countQb.getCount(),
		]);

		return {
			count,
			items,
		};
	}

	async findAllWithKeyByPosition(
		unitId: string,
		isForCC?: boolean,
		recordTypeKey?: ERecordType,
		query?: RecordPrefixQueryParamDto,
	): Promise<{ count: number; items: RecordPrefix[] }> {
		const { positionId = undefined } = query;
		const [currentYear] = await convertToEthiopianDate(Date.now());

		const sequenceJoinCondition = recordTypeKey
			? "recordSequence.year = :currentYear AND recordSequence.unitId = :unitId AND recordSequence.recordSequenceType = :recordTypeKey"
			: "recordSequence.year = :currentYear AND recordSequence.unitId = :unitId";

		const qb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.leftJoinAndSelect(
				"prefix.recordSequences",
				"recordSequence",
				sequenceJoinCondition,
				{ currentYear, unitId, ...(recordTypeKey ? { recordTypeKey } : {}) },
			)
			.where("prefix.unitId = :unitId", { unitId });

		if (recordTypeKey !== undefined) {
			qb.andWhere("prefix.recordTypeKey = :recordTypeKey", { recordTypeKey });
		}

		if (isForCC !== undefined) {
			qb.andWhere("prefix.isForCC = :isForCC", { isForCC });
		}

		if (positionId) {
			qb.andWhere("prefix.positionId = :positionId", { positionId });
		} else {
			qb.andWhere("prefix.positionId IS NOT NULL");
		}

		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}

		if (query?.take !== undefined) {
			qb.take(query.take);
		}

		const countQb = this.recordPrefixRepository
			.createQueryBuilder("prefix")
			.where("prefix.unitId = :unitId", { unitId });

		if (recordTypeKey !== undefined) {
			countQb.andWhere("prefix.recordTypeKey = :recordTypeKey", {
				recordTypeKey,
			});
		}

		if (isForCC !== undefined) {
			countQb.andWhere("prefix.isForCC = :isForCC", { isForCC });
		}

		if (positionId) {
			countQb.andWhere("prefix.positionId = :positionId", { positionId });
		} else {
			countQb.andWhere("prefix.positionId IS NOT NULL");
		}

		const [items, count] = await Promise.all([
			qb.getMany(),
			countQb.getCount(),
		]);

		return {
			count,
			items,
		};
	}
}
