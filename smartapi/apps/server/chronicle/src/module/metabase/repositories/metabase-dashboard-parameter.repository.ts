import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { MetabaseDashboardParameter } from "@/so/entities/chronicle/metabase/metabase-dashboard-parameter.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class MetabaseDashboardParameterRepository extends TExtraCrudRepository<MetabaseDashboardParameter> {
	constructor(
		@InjectRepository(MetabaseDashboardParameter)
		private readonly metabaseDashboardParameterRepository: Repository<MetabaseDashboardParameter>,
	) {
		super(metabaseDashboardParameterRepository, "metabaseDashboardId");
	}
}
