import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { MuseumClosedDateQueryDto } from "../dtos/museum-closed-date.dto";

@Injectable()
export class MuseumClosedDateRepository extends TEntityCrudRepository<MuseumClosedDate> {
	constructor(
		@InjectRepository(MuseumClosedDate)
		private readonly museumClosedDateRepository: Repository<MuseumClosedDate>,
	) {
		super(museumClosedDateRepository);
	}

	async findAll(query: MuseumClosedDateQueryDto) {
		const { skip, take, order, fromDate, toDate } = query;

		const qb = this.museumClosedDateRepository.createQueryBuilder("m");

		if (fromDate && toDate) {
			qb.andWhere("m.date BETWEEN :from AND :to", {
				from: fromDate,
				to: toDate,
			});
		} else if (fromDate) {
			qb.andWhere("m.date >= :from", { from: fromDate });
		} else if (toDate) {
			qb.andWhere("m.date <= :to", { to: toDate });
		}

		if (skip !== undefined) qb.skip(skip);
		if (take !== undefined) qb.take(take);

		if (order) {
			Object.entries(order).forEach(([field, direction]) => {
				qb.addOrderBy(`m.${field}`, direction as "ASC" | "DESC");
			});
		}
		const [items, count] = await qb.getManyAndCount();

		return { count, items };
	}
}
