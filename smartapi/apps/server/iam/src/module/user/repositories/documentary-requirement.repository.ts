import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DocumentaryRequirement } from "@/so/entities/iam/user/documentary-requirement.entity";
import { EUserDocumentType } from "@/so/utils/enums/user.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class DocumentaryRequirementRepository extends TEntityCrudRepository<DocumentaryRequirement> {
	constructor(
		@InjectRepository(DocumentaryRequirement)
		private readonly documentaryEvidenceRepo: Repository<DocumentaryRequirement>,
	) {
		super(documentaryEvidenceRepo);
	}

	async findByType(
		type: EUserDocumentType,
		query: QueryParamsDto<DocumentaryRequirement>,
	): Promise<any> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.documentaryEvidenceRepo.findAndCount({
			where: {
				type,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
