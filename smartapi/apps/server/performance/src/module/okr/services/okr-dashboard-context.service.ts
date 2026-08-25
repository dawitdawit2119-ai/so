import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import {
	BadRequestException,
	ForbiddenException,
	Injectable,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";

export type TOkrDashboardRole = "deputy" | "director" | "teamLead" | "employee";

export type TOkrDashboardContext = {
	dashboardRole: TOkrDashboardRole;
	contextPositionId: string;
	positionTypeKey: string;
};

@Injectable()
export class OkrDashboardContextService {
	constructor(private readonly dataSource: DataSource) {}

	async resolveContext(
		user: TCurrentUser,
		query: OkrDashboardReportQueryDto,
	): Promise<TOkrDashboardContext> {
		const callerPositionId = user.employee?.position?.id;
		if (!callerPositionId) {
			throw new BadRequestException(
				"Current position context is required. Set x-current-position-id header.",
			);
		}

		const contextPositionId = query.contextPositionId ?? callerPositionId;
		await this.assertPositionWithinCallerSubtree(
			callerPositionId,
			contextPositionId,
		);

		const callerPositionTypeKey =
			user.employee?.position?.positionType?.key ??
			user.employee?.position?.key ??
			undefined;

		const contextRow = await this.dataSource.query(
			`SELECT p.id, pt.key AS "positionTypeKey"
			 ,
			 CASE
				WHEN LOWER(REGEXP_REPLACE(COALESCE(pt.key, ''), '[\\s_-]+', '', 'g')) LIKE '%director%' THEN 'director'
				WHEN LOWER(REGEXP_REPLACE(COALESCE(pt.key, ''), '[\\s_-]+', '', 'g')) LIKE '%teamleader%' THEN 'teamLead'
				WHEN LOWER(REGEXP_REPLACE(COALESCE(pt.key, ''), '[\\s_-]+', '', 'g')) LIKE '%deputy%'
					OR LOWER(REGEXP_REPLACE(COALESCE(pt.key, ''), '[\\s_-]+', '', 'g')) LIKE '%officehead%' THEN 'deputy'
				WHEN LOWER(REGEXP_REPLACE(COALESCE(pt.key, ''), '[\\s_-]+', '', 'g')) LIKE '%employee%' THEN 'employee'
				ELSE NULL
			 END AS "resolvedDashboardRole"
			 FROM iam.positions p
			 LEFT JOIN iam.position_types pt ON pt.id = p.position_type_id
			 WHERE p.id = $1 AND p.deleted_at IS NULL`,
			[contextPositionId],
		);
		const positionTypeKey = contextRow?.[0]?.positionTypeKey as
			| string
			| undefined;
		const resolvedDashboardRole = contextRow?.[0]?.resolvedDashboardRole as
			| TOkrDashboardRole
			| undefined;
		if (!positionTypeKey) {
			throw new BadRequestException(
				"Unable to resolve position type for dashboard context.",
			);
		}
		const resolvedRole =
			this.mapPositionTypeToRole(callerPositionTypeKey) ??
			resolvedDashboardRole ??
			this.mapPositionTypeToRole(positionTypeKey);
		if (!resolvedRole) {
			throw new BadRequestException(
				`Unsupported position type key for dashboard role resolution: ${positionTypeKey}`,
			);
		}
		const overrideRole = query.dashboardRoleOverride;
		const dashboardRole = overrideRole ?? resolvedRole;
		if (overrideRole && overrideRole !== resolvedRole) {
			throw new ForbiddenException(
				"Dashboard role override is not allowed for the selected context position.",
			);
		}

		return {
			dashboardRole,
			contextPositionId,
			positionTypeKey,
		};
	}

	async assertQueryScopeWithinContext(
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	): Promise<void> {
		const positionIds = [query.positionId, query.teamPositionId].filter(
			(value): value is string => Boolean(value),
		);
		for (const positionId of positionIds) {
			await this.assertPositionWithinCallerSubtree(
				contextPositionId,
				positionId,
			);
		}

		if (query.employeePositionId) {
			const rows = await this.dataSource.query(
				`SELECT ep.id
				 FROM iam.employee_positions ep
				 INNER JOIN iam.positions p ON p.id = ep.position_id
				 WHERE ep.id = $1
					AND ep.is_current = true
					AND p.deleted_at IS NULL
					AND p.id IN (
						WITH RECURSIVE subtree AS (
							SELECT id
							FROM iam.positions
							WHERE id = $2 AND deleted_at IS NULL
							UNION ALL
							SELECT child.id
							FROM iam.positions child
							INNER JOIN subtree s ON s.id = child.parent_position_id
							WHERE child.deleted_at IS NULL
						)
						SELECT id FROM subtree
					)`,
				[query.employeePositionId, contextPositionId],
			);
			if (!rows.length) {
				throw new ForbiddenException(
					"employeePositionId is outside your dashboard context scope.",
				);
			}
		}

		if (query.employeeId) {
			const rows = await this.dataSource.query(
				`SELECT e.id
				 FROM iam.employees e
				 INNER JOIN iam.employee_positions ep ON ep.employee_id = e.id AND ep.is_current = true
				 INNER JOIN iam.positions p ON p.id = ep.position_id
				 WHERE e.id = $1
					AND p.deleted_at IS NULL
					AND p.id IN (
						WITH RECURSIVE subtree AS (
							SELECT id
							FROM iam.positions
							WHERE id = $2 AND deleted_at IS NULL
							UNION ALL
							SELECT child.id
							FROM iam.positions child
							INNER JOIN subtree s ON s.id = child.parent_position_id
							WHERE child.deleted_at IS NULL
						)
						SELECT id FROM subtree
					)`,
				[query.employeeId, contextPositionId],
			);
			if (!rows.length) {
				throw new ForbiddenException(
					"employeeId is outside your dashboard context scope.",
				);
			}
		}
	}

	private async assertPositionWithinCallerSubtree(
		callerPositionId: string,
		contextPositionId: string,
	): Promise<void> {
		const rows = await this.dataSource.query(
			`WITH RECURSIVE subtree AS (
				SELECT id
				FROM iam.positions
				WHERE id = $1 AND deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			)
			SELECT id FROM subtree WHERE id = $2`,
			[callerPositionId, contextPositionId],
		);
		if (!rows.length) {
			throw new ForbiddenException(
				"Requested dashboard context is outside your organizational scope.",
			);
		}
	}

	private mapPositionTypeToRole(
		positionTypeKey: string,
	): TOkrDashboardRole | null {
		const normalizedKey = positionTypeKey
			.trim()
			.replace(/[\s_-]+/g, "")
			.toLowerCase();

		const aliases: Record<string, TOkrDashboardRole> = {
			performancedirector: "director",
			performanceinternaldirector: "director",
			performanceteamleader: "teamLead",
			performanceexpert: "employee",
			performanceemployee: "employee",
			performanceofficehead: "deputy",
			performanceofficerhead: "deputy",
			expert: "employee",
		};

		const aliasRole = aliases[normalizedKey];
		if (aliasRole) {
			return aliasRole;
		}

		if (normalizedKey.includes("director")) {
			return "director";
		}
		if (normalizedKey.includes("teamleader")) {
			return "teamLead";
		}
		if (
			normalizedKey.includes("deputy") ||
			normalizedKey.includes("officehead")
		) {
			return "deputy";
		}

		if (
			normalizedKey === EPositionTypeKey.DEPUTY.toLowerCase() ||
			normalizedKey === EPositionTypeKey.OFFICE_HEAD.toLowerCase() ||
			normalizedKey === "officehead"
		) {
			return "deputy";
		}

		if (
			normalizedKey === EPositionTypeKey.DIRECTOR.toLowerCase() ||
			normalizedKey === EPositionTypeKey.INTERNAL_DIRECTOR.toLowerCase() ||
			normalizedKey === "internaldirector"
		) {
			return "director";
		}

		if (
			normalizedKey === EPositionTypeKey.TEAM_LEADER.toLowerCase() ||
			normalizedKey === "teamleader"
		) {
			return "teamLead";
		}
		if (normalizedKey === EPositionTypeKey.EMPLOYEE.toLowerCase()) {
			return "employee";
		}
		if (normalizedKey === "expert") {
			return "employee";
		}
		return null;
	}
}
