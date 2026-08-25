import { RecordSequence } from "@/so/entities/record/record/record-sequence.entity";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RecordSequenceListQueryDto } from "../dtos/record-sequence.dto";

@Injectable()
export class RecordSequenceRepository {
	constructor(
		@InjectRepository(RecordSequence)
		private readonly recordSequenceRepository: Repository<RecordSequence>,
	) {}

	async findByFilters(
		unitId: string,
		query?: RecordSequenceListQueryDto,
	): Promise<{ count: number; items: RecordSequence[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: Record<string, unknown> = { unitId };

		if (query?.recordTagId !== undefined) {
			where.recordPrefix = { recordTagId: query.recordTagId };
		}

		if (query?.year !== undefined) {
			where.year = query.year;
		}

		if (query?.recordSequenceType !== undefined) {
			where.recordSequenceType = query.recordSequenceType;
		}

		if (query?.recordPrefixId !== undefined) {
			where.recordPrefixId = query.recordPrefixId;
		}

		const [items, count] = await this.recordSequenceRepository.findAndCount({
			where,
			relations: {
				recordPrefix: true,
			},
			...options,
		});

		return { count, items };
	}

	async findById(id: string): Promise<RecordSequence | null> {
		return await this.recordSequenceRepository.findOne({
			where: { id },
			select: {
				id: true,
				count: true,
				unitId: true,
				year: true,
				recordSequenceType: true,
				recordPrefixId: true,
			},
		});
	}

	async updateCount(id: string, count: number): Promise<void> {
		await this.recordSequenceRepository.update(id, { count });
	}

	async findByIdAfterUpdate(id: string): Promise<RecordSequence | null> {
		return await this.recordSequenceRepository.findOne({
			where: { id },
			relations: {
				recordPrefix: true,
			},
		});
	}

	async createOne(data: Partial<RecordSequence>): Promise<RecordSequence> {
		const entity = this.recordSequenceRepository.create(data);
		await this.recordSequenceRepository.insert(entity);
		return entity;
	}
}
