import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import {
	ForbiddenException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { PositionTypeRepository } from "../repositories/position-type.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	MigratePositionFromDto,
	MigratePositionFromParamsDto,
	PositionTypeDto,
} from "../dtos/position-type.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { DeleteResult } from "typeorm";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class PositionTypeService extends TExtraCrudService<PositionType> {
	constructor(
		private readonly positionTypeRepository: PositionTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(positionTypeRepository, rmsRMQClient);
	}

	async create(itemData: any): Promise<PositionType | PositionType[]> {
		return await this.positionTypeRepository.create({
			...itemData,
			isSystem: false,
		});
	}

	async findPositionTypes() {
		return await this.positionTypeRepository.findPositionTypes();
	}

	async findAllCommon(query: QueryParamsDto<PositionType>) {
		return await this.positionTypeRepository.findAllCommon(query);
	}

	async findAllCommonAndUnit(
		unitId: string,
		query: QueryParamsDto<PositionType>,
	) {
		return await this.positionTypeRepository.findAllCommonAndUnit(
			unitId,
			query,
		);
	}

	async updatePositionType(
		id: string,
		itemData: PositionTypeDto,
		user: TCurrentUser,
	) {
		const positionType = await this.positionTypeRepository.findOne(id);
		if (!positionType) {
			throw new NotFoundException("position_type_not_found");
		}
		if (positionType.isSystem) {
			throw new ForbiddenException("position_type_not_allowed_to_update");
		}
		return await this.positionTypeRepository.update(id, {
			...itemData,
			isSystem: false,
		});
	}

	async deletePositionType(
		id: string,
		user: TCurrentUser,
	): Promise<DeleteResult> {
		const positionType = await this.positionTypeRepository.findOne(id);
		if (!positionType) {
			throw new NotFoundException("position_type_not_found");
		}
		if (positionType.isSystem) {
			throw new ForbiddenException("position_type_not_allowed_to_delete");
		}
		return await this.positionTypeRepository.delete(id);
	}

	async migratePositionFrom(
		paramDto: MigratePositionFromParamsDto,
		user: TCurrentUser,
	) {
		const fromPositionType = await this.positionTypeRepository.findOne(
			paramDto.fromId,
		);
		if (!fromPositionType) {
			throw new NotFoundException("from_position_type_not_found");
		}
		const toPositionType = await this.positionTypeRepository.findOne(
			paramDto.toId,
		);
		if (!toPositionType) {
			throw new NotFoundException("to_position_type_not_found");
		}
		return await this.positionTypeRepository.migratePositionFrom(
			paramDto,
			user,
		);
	}

	async migrateByPosition(
		toId: string,
		body: MigratePositionFromDto,
		user: TCurrentUser,
	) {
		return await this.positionTypeRepository.migrateByPosition(
			toId,
			body,
			user,
		);
	}
}
