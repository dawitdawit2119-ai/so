import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Position } from "../../entities/iam/organization-structure/position.entity";
import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";

@Injectable()
export class NotificationRepository {
	constructor(
		@InjectRepository(Position)
		private readonly positionRepository: Repository<Position>,
		@InjectRepository(EmployeePosition)
		private readonly employeePositionRepository: Repository<EmployeePosition>,
	) {}

	async getPositionEmployees(positionIds: string[], manager: EntityManager) {
		return await manager
			.getRepository(Position)
			.createQueryBuilder("position")
			.leftJoinAndSelect(
				"position.employeePositions",
				"ep",
				"ep.isCurrent = :isCurrent",
				{ isCurrent: true },
			)
			.leftJoinAndSelect("ep.employee", "employee")
			.where("position.id IN (:...positionIds)", { positionIds })
			.select(["position.id", "ep.id", "employee.userId", "employee.name"])
			.getMany();
	}

	async getEmployeePositions(
		employeePositionIds: string[],
		manager: EntityManager,
	) {
		return await manager
			.getRepository(EmployeePosition)
			.createQueryBuilder("employeePosition")
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.where("employeePosition.id IN (:...employeePositionIds)", {
				employeePositionIds,
			})
			.select(["employeePosition.id", "employee.userId", "employee.name"])
			.getMany();
	}
}
