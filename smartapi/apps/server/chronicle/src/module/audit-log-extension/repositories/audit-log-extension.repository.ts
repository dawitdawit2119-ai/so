import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuditLogCommand } from "@/so/modules/mezgeb/mezgeb/listener/entities/audit-log-command.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const UNIT_ADMIN_AUDIT_ENTITIES = [
	"unit_configurations",
	"record_prefixes",
	"resource_type",
	"resource",
	"template",
	"template_setting",
	// "template_setting_value",
	"seals",
	"headers",
	"footers",
	"positions",
	"position_type_permissions",
	"position_configurations",
	"position_type_configuration",
	"position_types",
	"unit_settings",
];

const SUPER_ADMIN_AUDIT_ENTITIES = [
	"units",
	"organizations",
	"organization_configurations",
	"system_configurations",
];

@Injectable()
export class AuditLogExtensionRepository {
	constructor(
		@InjectRepository(AuditLogCommand)
		private readonly auditLogCommandRepository: Repository<AuditLogCommand>,
	) {}

	async findUnitAdminAuditLogs(
		unitId: string,
		query: QueryParamsDto<AuditLogCommand>,
	) {
		return await this.findAuditLogsByEntityNames(
			UNIT_ADMIN_AUDIT_ENTITIES,
			query,
			unitId,
		);
	}

	async findSuperAdminAuditLogs(query: QueryParamsDto<AuditLogCommand>) {
		return await this.findAuditLogsByEntityNames(
			SUPER_ADMIN_AUDIT_ENTITIES,
			query,
		);
	}

	private async findAuditLogsByEntityNames(
		entityNames: string[],
		query: QueryParamsDto<AuditLogCommand>,
		unitId?: string,
	) {
		const baseQuery =
			this.auditLogCommandRepository.createQueryBuilder("audit_log_commands");

		baseQuery
			.leftJoin("audit_log_commands.auditLog", "auditLog")
			.where("audit_log_commands.entityName IN (:...entityNames)", {
				entityNames,
			})
			.andWhere("auditLog.status = :status", { status: "Commit" })
			.andWhere("audit_log_commands.queryMethod IN (:...queryMethods)", {
				queryMethods: ["INSERT", "UPDATE", "DELETE"],
			});

		if (unitId) {
			baseQuery.andWhere(
				"(audit_log_commands.entity ->> 'unitId' = :unitId OR audit_log_commands.entity ->> 'unit_id' = :unitId)",
				{ unitId },
			);
		}

		const count = await baseQuery.clone().getCount();
		const items = await baseQuery
			.clone()
			.select("audit_log_commands.entityName", "entityName")
			.addSelect("audit_log_commands.createdAt", "createdAt")
			.addSelect("audit_log_commands.queryMethod", "queryMethod")
			.addSelect("auditLog.user", "user")
			.addSelect("audit_log_commands.changes", "changes")
			.addSelect("audit_log_commands.payload", "payload")
			.orderBy("audit_log_commands.createdAt", "DESC")
			.offset(query?.skip ?? 0)
			.limit(query?.take ?? 10)
			.getRawMany();

		return { count, items };
	}
}
