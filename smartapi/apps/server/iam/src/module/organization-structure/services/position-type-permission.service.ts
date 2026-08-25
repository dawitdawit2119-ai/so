import { Injectable } from "@nestjs/common";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { PositionTypePermission } from "@/so/entities/iam/organization-structure/position-type-permission.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { PositionTypePermissionRepository } from "../repositories/position-type-permission.repository";
import { PositionTypeRepository } from "../repositories/position-type.repository";

@Injectable()
export class PositionTypePermissionService extends TRelationCrudService<
	PositionTypePermission,
	PositionType,
	Permission
> {
	constructor(
		private readonly employeePositionRepository: PositionTypePermissionRepository,
		private readonly positionRepository: PositionTypeRepository,
		private readonly authRepository: AuthRepository,
		private readonly transactionService: TransactionService,
	) {
		super(employeePositionRepository);
	}
}
