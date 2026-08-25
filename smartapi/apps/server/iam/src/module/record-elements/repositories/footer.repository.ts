import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOptionsWhere, IsNull, Repository } from "typeorm";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordFooterRepository extends FileCrudRepository<RecordFooter> {
	constructor(
		@InjectRepository(RecordFooter)
		private readonly footerRepository: Repository<RecordFooter>,
	) {
		super(footerRepository, "unitId");
	}

	override async findAll(
		query: QueryParamsDto<RecordFooter>,
		parentId: string,
		positionId?: string,
		recordTypeKey?: ERecordType,
	): Promise<{ count: number; items: RecordFooter[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where:
			| FindOptionsWhere<RecordFooter>
			| FindOptionsWhere<RecordFooter>[] =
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

		const [items, count] = await this.footerRepository.findAndCount({
			where,
			...options,
		});

		return { count, items };
	}

	async activeFooterExists(unitId: string): Promise<boolean> {
		const exists = await this.footerRepository.exists({
			where: {
				isCurrent: true,
				unitId: unitId,
			},
		});

		return exists;
	}
}
