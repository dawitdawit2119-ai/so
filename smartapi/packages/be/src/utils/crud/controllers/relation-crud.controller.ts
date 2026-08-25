import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiParam } from "@nestjs/swagger";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import {
	AssignFirstForSecondDTO,
	AssignSecondForFirstDTO,
} from "../dtos/relation-crud.dto";
import type { TRelationCrudService } from "../services/relation-crud.service";
import {
	IdParamDto,
	RemoveFirstsForSecondDto,
	RemoveSecondsForFirstDto,
} from "../dtos/param.dto";
import { ApiPaginationQuery } from "../deocrators/pagination.decorator";
import { validateDto } from "../dtos/validate.dto";
import { IsPublic } from "../../../modules/auth/decorators/public.decorator";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";
import { PermissionGuard } from "../../../modules/auth/services/permission.guard";
import { CurrentUser } from "../../../modules/auth/decorators/current-user.decorator";

export type TRelationCrudOptions = {
	createDto?: { new (): NonNullable<unknown> };
	updateDto?: { new (): NonNullable<unknown> };
	createPermission?: string[];
	updatePermission?: string[];
	deletePermission?: string[];
	findPermission?: string[];
	findAllPermission?: string[];
	isCreatePublic?: boolean;
	isUpdatePublic?: boolean;
	isDeletePublic?: boolean;
	isFindPublic?: boolean;
	isFindAllPublic?: boolean;
};

export function TRelationCrudController<T, U, V>(
	options?: TRelationCrudOptions,
) {
	@Controller()
	@ApiBearerAuth()
	class TRelationCrudControllerHost {
		constructor(
			public readonly schemaCrudService: TRelationCrudService<T, U, V>,
		) {}

		@Get("/given-first/:id")
		@IsPublic(options?.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options?.findPermission))
		@ApiPaginationQuery()
		@ApiParam({ name: "id", description: "the First entity Id" })
		async getGivenFirst(
			@Param() dto: IdParamDto,
			@Query() query: QueryParamsDto<V>,
		) {
			return await this.schemaCrudService.givenFirst(dto.id, query);
		}

		@Get("/given-second/:id")
		@IsPublic(options?.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options?.findPermission))
		@ApiPaginationQuery()
		@ApiParam({ name: "id", description: "the Second entity Id" })
		async getGivenSecond(
			@Param() dto: IdParamDto,
			@Query() query: QueryParamsDto<U>,
		) {
			return await this.schemaCrudService.givenSecond(dto.id, query);
		}

		@Post("assign-firsts-for-second")
		@IsPublic(options?.isCreatePublic ?? false)
		@UseGuards(PermissionGuard(options?.createPermission))
		@ApiBody({ type: AssignFirstForSecondDTO })
		async assignSecond(@Body() itemData: any) {
			await validateDto(AssignFirstForSecondDTO, itemData);
			return await this.schemaCrudService.assignFirstsForSecond(
				itemData.secondId,
				itemData.firstIds,
				{
					...itemData,
					secondId: undefined,
					firstIds: undefined,
				},
			);
		}

		@Post("assign-seconds-for-first")
		@IsPublic(options?.isCreatePublic ?? false)
		@UseGuards(PermissionGuard(options?.createPermission))
		@ApiBody({ type: AssignSecondForFirstDTO })
		async assignFirst(@Body() itemData: any) {
			await validateDto(AssignSecondForFirstDTO, itemData);
			return await this.schemaCrudService.assignSecondsForFirst(
				itemData.firstId,
				itemData.secondIds,
				{
					...itemData,
					firstId: undefined,
					secondIds: undefined,
				},
			);
		}

		@Delete("/:id")
		@IsPublic(options?.isDeletePublic ?? false)
		@UseGuards(PermissionGuard(options?.deletePermission))
		async delete(@Param() dto: IdParamDto) {
			return await this.schemaCrudService.delete(dto.id);
		}

		// @Post("remove-firsts-for-second")
		async removeFirstsForSecond(@Body() dto: RemoveFirstsForSecondDto) {
			return await this.schemaCrudService.removeFirstsForSecond(
				dto.secondId,
				dto.firstsId,
			);
		}
		// @Post("remove-seconds-for-first")
		async removeSecondsForFirst(@Body() dto: RemoveSecondsForFirstDto) {
			return await this.schemaCrudService.removeSecondsForFirst(
				dto.firstId,
				dto.secondIds,
			);
		}

		@Get("/:id")
		@IsPublic(options?.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options?.findPermission))
		async findOne(
			@Param() idParamDto: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			return await this.schemaCrudService.findOne(idParamDto.id, user);
		}
	}

	return TRelationCrudControllerHost;
}
