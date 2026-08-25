import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Staff } from "@/so/entities/chronicle/cms/staff.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { StaffParams } from "../dtos/staff.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class StaffRepository extends FileCrudRepository<Staff> {
	constructor(
		@InjectRepository(Staff)
		private readonly staffRepository: Repository<Staff>,
	) {
		super(staffRepository, "unitId");
	}

	async findAllStaff(
		parentId: string,
		query?: QueryParamsDto<Staff>,
		staffQuery?: StaffParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: Staff[] }> {
		const repo = manager
			? manager.getRepository<Staff>(this.staffRepository.metadata.target)
			: this.staffRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = staffQuery || {};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				isActive,
			},
			...options,
			relations: {
				employee: {
					employeePositions: {
						position: true,
					},
				},
			},
		});

		return {
			count,
			items,
		};
	}
}
