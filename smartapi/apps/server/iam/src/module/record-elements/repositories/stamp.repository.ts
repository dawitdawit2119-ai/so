import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class EmployeeStampRepository extends FileCrudRepository<EmployeeStamp> {
	constructor(
		@InjectRepository(EmployeeStamp)
		private readonly employeeStampRepository: Repository<EmployeeStamp>,
	) {
		super(employeeStampRepository, "employeePositionId");
	}

	async findAllByEmployeePositionId(
		query: QueryParamsDto<EmployeeStamp>,
		employeePositionId?: string,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.employeeStampRepository.findAndCount({
			where: {
				employeePositionId: employeePositionId,
				isCurrent: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
