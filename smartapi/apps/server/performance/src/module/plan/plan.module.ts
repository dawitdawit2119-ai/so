import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { PositionService } from "@/so/entities/performance/plan/position-service.entity";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { PlanController } from "./controllers/plan.controller";
import { EmployeePlanController } from "./controllers/employee-plan.controller";
import { PositionServiceController } from "./controllers/position-service.controller";
import { PlanRepository } from "./repositories/plan.repository";
import { EmployeePlanRepository } from "./repositories/employee-plan.repository";
import { PositionServiceRepository } from "./repositories/position-service.repository";
import { PlanService } from "./services/plan.service";
import { EmployeePlanService } from "./services/employee-plan.service";
import { PositionServiceService } from "./services/position-service.service";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { PlanYearController } from "./controllers/plan-year.controller";
import { PlanYearRepository } from "./repositories/plan-year.repository";
import { PlanYearService } from "./services/plan-year.service";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";
import { PlanTeam } from "@/so/entities/performance/plan/plan-team.entity";
import { PlanTeamMember } from "@/so/entities/performance/plan/plan-team-member.entity";
import { PlanTeamController } from "./controllers/plan-team.controller";
import { PlanTeamMemberController } from "./controllers/plan-team-member.controller";
import { PlanTeamRepository } from "./repositories/plan-team.repository";
import { PlanTeamMemberRepository } from "./repositories/plan-team-member.repository";
import { PlanTeamService } from "./services/plan-team.service";
import { PlanTeamMemberService } from "./services/plan-team-member.service";
import { ExecutionRepository } from "../queue/repositories/execution.repository";
import { ExecutionService } from "../queue/services/execution.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Plan,
			EmployeePlan,
			PositionService,
			Position,
			EmployeePosition,
			Service,
			PlanYear,
			PlanTeam,
			PlanTeamMember,
		]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
		MinioModule.register(minioConfig),
		NotificationModule,
	],
	controllers: [
		PlanController,
		EmployeePlanController,
		PositionServiceController,
		PlanYearController,
		PlanTeamController,
		PlanTeamMemberController,
	],
	providers: [
		PlanRepository,
		EmployeePlanRepository,
		PositionServiceRepository,
		PlanYearRepository,
		PlanTeamRepository,
		PlanTeamMemberRepository,
		PlanService,
		EmployeePlanService,
		PositionServiceService,
		PlanYearService,
		PlanTeamService,
		PlanTeamMemberService,
	],
	exports: [],
})
export class PlanModule {}
