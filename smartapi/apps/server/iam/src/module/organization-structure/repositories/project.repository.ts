import { Project } from "@/so/entities/iam/organization-structure/project.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class ProjectRepository extends TExtraCrudRepository<Project> {
	constructor(
		@InjectRepository(Project)
		private readonly projectRepo: Repository<Project>,
	) {
		super(projectRepo, "unitId");
	}
}
