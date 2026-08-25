import { Body, Controller, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { IdParamDto } from "@tria-plc/api-common/utils/crud/dtos/param.dto";
import {
	EIAMRoutePath,
	EIamPermissionKey,
	PermissionGuard,
} from "@tria-plc/iamapi-common";
import { UnitConfigurationExtensionDto } from "../dtos/unit-configuration-extension.dto";
import { UnitConfigurationExtensionService } from "../services/unit-configuration-extension.service";

@ApiTags("Unit Configuration Extensions")
@ApiBearerAuth()
@Controller({
	path: `${EIAMRoutePath.UNIT_CONFIGURATIONS}-extensions`,
	version: "1",
})
export class UnitConfigurationExtensionController {
	constructor(private readonly service: UnitConfigurationExtensionService) {}

	@Post()
	@UseGuards(PermissionGuard([EIamPermissionKey.CREATE_UNIT_CONFIGURATION]))
	@ApiBody({ type: UnitConfigurationExtensionDto })
	create(@Body() itemData: UnitConfigurationExtensionDto) {
		return this.service.create(itemData);
	}

	@Put(":id")
	@UseGuards(PermissionGuard([EIamPermissionKey.UPDATE_UNIT_CONFIGURATION]))
	@ApiBody({ type: UnitConfigurationExtensionDto })
	update(
		@Param() param: IdParamDto,
		@Body() itemData: UnitConfigurationExtensionDto,
	) {
		return this.service.update(param.id, itemData);
	}
}
