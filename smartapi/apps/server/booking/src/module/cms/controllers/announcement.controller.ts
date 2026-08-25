import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { Announcement } from "@/so/entities/cms/announcement.entity";
import {
	CreateAnnouncementDto,
	UpdateAnnouncementDto,
} from "../dtos/announcement.dto";
import { AnnouncementService } from "../services/announcement.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";

const options: TEntityCrudOptions = {
	createDto: CreateAnnouncementDto,
	updateDto: UpdateAnnouncementDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "announcements", version: "1" })
@ApiTags("CMS: Announcement")
@ApiBearerAuth()
export class AnnouncementController extends FileCrudController<Announcement>(
	options,
) {
	constructor(protected readonly announcementService: AnnouncementService) {
		super(announcementService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.announcementService.findAll(query);
	}
}
