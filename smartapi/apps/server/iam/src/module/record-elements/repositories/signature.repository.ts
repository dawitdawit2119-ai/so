import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";

@Injectable()
export class EmployeeSignatureRepository extends FileCrudRepository<EmployeeSignature> {
	constructor(
		@InjectRepository(EmployeeSignature)
		private readonly employeeSignatureRepository: Repository<EmployeeSignature>,
	) {
		super(employeeSignatureRepository, "employeeId");
	}

	async findAllByEmployeeId(
		query: QueryParamsDto<EmployeeSignature>,
		employeeId?: string,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.employeeSignatureRepository.findAndCount({
			where: {
				employeeId,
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
