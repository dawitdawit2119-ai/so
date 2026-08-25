import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";

import { Document } from "@/so/entities/dms/document/document.entity";

import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";

import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";

import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

import { countValidFavorites } from "src/util/dms-document-stats";

import { Injectable } from "@nestjs/common";

import { InjectDataSource } from "@nestjs/typeorm";

import { DataSource } from "typeorm";

import { DocumentCollaboratorRepository } from "./document-collaborator.repository";
import { FolderRepository } from "./folder.repository";

@Injectable()
export class ReportRepository {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly folderRepository: FolderRepository,
		private readonly documentCollaboratorRepository: DocumentCollaboratorRepository,
	) {}

	async myActivityReport(userId: string) {
		const [
			initiatedCount,
			favoriteCount,
			archivedCount,
			collaboratorCount,
			mySharesCount,
		] = await Promise.all([
			this.folderRepository.countMySubItemsAtRoot(userId),
			countValidFavorites(this.dataSource, userId),
			this.folderRepository.countMyArchivedSubItemsAtRoot(userId),
			this.folderRepository.countMyCollaborationsAtRoot(userId),
			this.documentCollaboratorRepository.countMySharesByOwner(userId),
		]);

		return {
			initiatedCount,

			favoriteCount,

			archivedCount,

			collaboratorCount,

			mySharesCount,
		};
	}

	async adminDashboardReport(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}) {
		const [
			countDocuments,

			groupedByDate,

			groupedByType,

			organizationSizeLimit,

			unitSizeLimitResult,

			topInitiators,
		] = await Promise.all([
			this.baseFilterQuery(payload)

				.select("COUNT(document_version.id)", "totalDocuments")

				.getRawOne(),

			this.getDailyDocumentCount(payload),

			this.baseFilterQuery(payload)

				.select("document.document_type", "type")

				.addSelect("COUNT(document_version.id)", "count")

				.groupBy("document.document_type")

				.getRawMany(),

			this.fetchOrganizationSizeLimit(payload),

			payload.organizationId
				? this.fetchUnitSizeLimit(payload)
				: Promise.resolve(undefined),

			this.fetchTopInitiators(payload),
		]);

		return {
			totalDocuments: Number(countDocuments?.totalDocuments ?? 0),

			organizationSizeLimit,

			unitSizeLimit: unitSizeLimitResult,

			documentsGroupedByDate: groupedByDate.map((item) => ({
				date: item.date,

				count: Number(item.count),
			})),

			documentsGroupedByType: groupedByType.map((item) => ({
				type: item.type,

				count: Number(item.count),
			})),

			topInitiators: topInitiators.map((item) => ({
				initiatorId: item.initiatorId,

				employeeName: item.employeeName,

				count: Number(item.count),
			})),
		};
	}

	private fetchTopInitiators(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}): Promise<
		Array<{ initiatorId: string; employeeName: string; count: string }>
	> {
		return this.baseFilterQuery(payload)

			.leftJoinAndSelect("document.initiator", "initiator")

			.leftJoinAndSelect("initiator.employee", "employee")

			.select("initiator.id", "initiatorId")

			.addSelect("employee.name", "employeeName")

			.addSelect("COUNT(document_version.id)", "count")

			.groupBy("initiator.id")

			.addGroupBy("employee.name")

			.orderBy("count", "DESC")

			.limit(5)

			.getRawMany();
	}

	private async getDailyDocumentCount(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}) {
		return await this.baseFilterQuery(payload)

			.select("DATE_TRUNC('day', document_version.created_at)", "date")

			.addSelect("COUNT(document_version.id)", "count")

			.groupBy("date")

			.orderBy("date", "DESC")

			.limit(5)

			.getRawMany();
	}

	private async fetchUnitSizeLimit(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}) {
		const qb = this.dataSource

			.getRepository(UnitSizeLimit)

			.createQueryBuilder("unit_size_limit")

			.leftJoin("unit_size_limit.unit", "unit");

		if (payload.unitId) {
			qb.where("unit_size_limit.unitId = :unitId", { unitId: payload.unitId });
		}

		if (payload.organizationId) {
			qb.andWhere("unit.organizationId = :organizationId", {
				organizationId: payload.organizationId,
			});
		}

		qb.select([
			'unit_size_limit.id AS "id"',
			'unit_size_limit.storageLimitBytes AS "storageLimitBytes"',
			'unit.id AS "unitId"',
			'unit.name AS "unitName"',
			// Live rollup from user_size_limits (not the stale limit row column).
			`(
				SELECT COALESCE(SUM(usl.storage_used_bytes), 0)
				FROM dms.user_size_limits usl
				INNER JOIN iam.employees emp ON emp.user_id = usl.user_id
				WHERE emp.unit_id = unit_size_limit.unit_id
			) AS "storageUsedBytes"`,
		]);

		return await qb.getRawMany();
	}

	private async fetchOrganizationSizeLimit(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}) {
		const qb = this.dataSource

			.getRepository(OrganizationSizeLimit)

			.createQueryBuilder("organization_size_limit")

			.leftJoin("organization_size_limit.organization", "organization");

		if (payload.organizationId) {
			qb.where("organization_size_limit.organizationId = :organizationId", {
				organizationId: payload.organizationId,
			});
		}

		qb.select([
			'organization_size_limit.id AS "id"',
			'organization_size_limit.storageLimitBytes AS "storageLimitBytes"',
			'organization.id AS "organizationId"',
			'organization.name AS "organizationName"',
			// Live rollup from user_size_limits (not the stale limit row column).
			`(
				SELECT COALESCE(SUM(usl.storage_used_bytes), 0)
				FROM dms.user_size_limits usl
				INNER JOIN iam.employees emp ON emp.user_id = usl.user_id
				WHERE emp.organization_id = organization_size_limit.organization_id
			) AS "storageUsedBytes"`,
		]);

		return await qb.getRawMany();
	}

	private baseFilterQuery(payload: {
		unitId?: string;

		organizationId?: string;

		startDate?: Date;

		endDate?: Date;
	}) {
		const query = this.dataSource

			.getRepository(DocumentVersion)

			.createQueryBuilder("document_version")

			.leftJoinAndSelect("document_version.document", "document")

			.where("document.deletedAt IS NULL")

			.andWhere("document_version.isLatest = :isLatest", { isLatest: true });

		if (payload.unitId) {
			query.andWhere("document.unitId = :unitId", { unitId: payload.unitId });
		}

		if (payload.organizationId) {
			query.andWhere("document.organizationId = :organizationId", {
				organizationId: payload.organizationId,
			});
		}

		if (payload.startDate) {
			query.andWhere("document_version.createdAt >= :startDate", {
				startDate: payload.startDate,
			});
		}

		if (payload.endDate) {
			query.andWhere("document_version.createdAt <= :endDate", {
				endDate: payload.endDate,
			});
		}

		return query;
	}

	async incomingReport(user: TCurrentUser) {
		const myPositionId = user.employee.position?.id;

		const myEmployeePositionId = user.employee.position?.employeePositionId;

		const rawAssignments = await this.dataSource.query(
			`

		WITH RECURSIVE assignment_tree AS (

			SELECT 

				i.id, 

				i.parent_assignment_id, 

				i.assignee_id, 

				i.assignee_position_id,

				i.status, 

				i.record_id,

				0 as level

			FROM record.incoming_instances i

			WHERE (i.assignee_id = $1 OR (i.assignee_position_id = $2 AND i.assignee_id IS NULL))

			

			UNION ALL

			

			SELECT 

				i.id, 

				i.parent_assignment_id, 

				i.assignee_id, 

				i.assignee_position_id,

				i.status, 

				i.record_id,

				at.level + 1

			FROM record.incoming_instances i

			JOIN assignment_tree at ON i.parent_assignment_id = at.id

		)

		SELECT 

			at.*,

			e.name as employee_name,

			p.name->>'en' as position_name_en,

			p.name->>'am' as position_name_am

		FROM assignment_tree at

		LEFT JOIN iam.employee_positions ep ON at.assignee_id = ep.id

		LEFT JOIN iam.employees e ON ep.employee_id = e.id

		LEFT JOIN iam.positions p ON at.assignee_position_id = p.id

		`,

			[myEmployeePositionId, myPositionId],
		);

		return rawAssignments;
	}
}
