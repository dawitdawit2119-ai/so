import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOptionsWhere, IsNull, Repository } from "typeorm";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordHeaderRepository extends FileCrudRepository<RecordHeader> {
	constructor(
		@InjectRepository(RecordHeader)
		private readonly headerRepository: Repository<RecordHeader>,
	) {
		super(headerRepository, "unitId");
	}

	override async findAll(
		query: QueryParamsDto<RecordHeader>,
		parentId?: string,
		positionId?: string,
		recordTypeKey?: ERecordType,
	): Promise<{ count: number; items: RecordHeader[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where:
			| FindOptionsWhere<RecordHeader>
			| FindOptionsWhere<RecordHeader>[] =
			positionId && recordTypeKey
				? [
						{ unitId: parentId, positionId, recordTypeKey },
						{ unitId: parentId, positionId: IsNull(), recordTypeKey },
						{ unitId: parentId, positionId: IsNull(), recordTypeKey: IsNull() },
					]
				: positionId
					? [
							{ unitId: parentId, positionId },
							{ unitId: parentId, positionId: IsNull() },
							{
								unitId: parentId,
								positionId: IsNull(),
								recordTypeKey: IsNull(),
							},
						]
					: { unitId: parentId };

		const [items, count] = await this.headerRepository.findAndCount({
			where,
			...options,
		});

		return { count, items };
	}

	async activeHeaderExists(unitId: string): Promise<boolean> {
		const exists = await this.headerRepository.exists({
			where: {
				isCurrent: true,
				unitId: unitId,
			},
		});

		return exists;
	}
}
