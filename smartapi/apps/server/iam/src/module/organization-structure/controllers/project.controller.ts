import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ProjectDto } from "../dtos/project.dto";
import { ProjectService } from "../services/project.service";
import { Project } from "@/so/entities/iam/organization-structure/project.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Project" },
	createDto: ProjectDto,
	updateDto: ProjectDto,
};

@Controller({ path: "projects", version: "1" })
@ApiTags("Projects")
export class ProjectController extends TExtraCrudController<Project>(options) {
	constructor(private readonly roleService: ProjectService) {
		super(roleService);
	}
}
