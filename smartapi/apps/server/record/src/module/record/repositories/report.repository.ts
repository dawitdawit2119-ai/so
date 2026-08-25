import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, IsNull, Repository } from "typeorm";
import { RecordPeriodTotals, SectorRecordReport } from "../dtos/report.dto";
import { SectorReportArgs } from "../types/sector-report.type";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";

@Injectable()
export class ReportRepository {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
	) {}

	async findRankZeroPositionId(unitId: string): Promise<string | null> {
		const position = await this.positionRepo.findOne({
			where: { unitId, parentPositionId: IsNull() },
			order: { rank: "ASC" },
			select: {
				id: true,
			},
		});
		return position?.id ?? null;
	}

	async getSectorRecordReportByUnitHierarchy(
		sectorId: string,
		rootUnitId: string,
		filters: SectorReportArgs,
	): Promise<SectorRecordReport[]> {
		const groupId = filters.groupId ?? null;
		const from = filters.from ?? null;
		const to = filters.to ?? null;

		const rows = await this.dataSource.query(
			`
			WITH RECURSIVE descendant_units AS (
				SELECT id FROM iam.units WHERE id = $2 AND deleted_at IS NULL
				UNION ALL
				SELECT u.id FROM iam.units u
				INNER JOIN descendant_units du ON u.parent_unit_id = du.id
				WHERE u.deleted_at IS NULL
			),
			root_sector AS (
				SELECT
					p.id,
					p.name
				FROM iam.positions p
				WHERE p.id = $1
					AND p.unit_id = $2
					AND p.deleted_at IS NULL
			),
			groups AS (
				SELECT
					root.id AS sector_id,
					root.name AS sector_name,
					child.id AS group_id,
					child.name AS group_name
				FROM root_sector root
				INNER JOIN iam.positions child
					ON child.parent_position_id = root.id
					AND child.unit_id IN (SELECT id FROM descendant_units)
					AND child.deleted_at IS NULL
				WHERE ($3::uuid IS NULL OR child.id = $3::uuid)
			),
			group_tree AS (
				SELECT
					g.sector_id,
					g.sector_name,
					g.group_id,
					g.group_name,
					g.group_id AS position_id,
					0 AS depth
				FROM groups g

				UNION ALL

				SELECT
					parent.sector_id,
					parent.sector_name,
					parent.group_id,
					parent.group_name,
					child.id AS position_id,
					parent.depth + 1 AS depth
				FROM group_tree parent
				INNER JOIN iam.positions child
					ON child.parent_position_id = parent.position_id
					AND child.unit_id IN (SELECT id FROM descendant_units)
					AND child.deleted_at IS NULL
			),
			outgoing_counts AS (
				SELECT
					gt.group_id,
					gt.depth > 0 AS is_child,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('day', now())
					) AS outgoing_today,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('week', now())
					) AS outgoing_this_week,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('month', now())
					) AS outgoing_this_month,
					COUNT(DISTINCT r.id) AS outgoing_all_time
				FROM group_tree gt
				LEFT JOIN record.records r
					ON r.initiator_position_id = gt.position_id
					AND ($4::date IS NULL OR r.created_at >= $4::date)
					AND ($5::date IS NULL OR r.created_at < ($5::date + INTERVAL '1 day'))
				GROUP BY gt.group_id, gt.depth > 0
			),
			incoming_counts AS (
				SELECT
					gt.group_id,
					gt.depth > 0 AS is_child,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('day', now())
					) AS incoming_today,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('week', now())
					) AS incoming_this_week,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('month', now())
					) AS incoming_this_month,
					COUNT(DISTINCT ii.id) AS incoming_all_time
				FROM group_tree gt
				LEFT JOIN record.incoming_instances ii
					ON ii.assignee_position_id = gt.position_id
					AND ($4::date IS NULL OR ii.created_at >= $4::date)
					AND ($5::date IS NULL OR ii.created_at < ($5::date + INTERVAL '1 day'))
				GROUP BY gt.group_id, gt.depth > 0
			)
			SELECT
				g.sector_id AS "sectorId",
				g.sector_name AS "sectorName",
				g.group_id AS "groupId",
				g.group_name AS "groupName",
				COALESCE(ic.incoming_today, 0) AS "incomingToday",
				COALESCE(ic.incoming_this_week, 0) AS "incomingThisWeek",
				COALESCE(ic.incoming_this_month, 0) AS "incomingThisMonth",
				COALESCE(ic.incoming_all_time, 0) AS "incomingAllTime",
				COALESCE(oc.outgoing_today, 0) AS "outgoingToday",
				COALESCE(oc.outgoing_this_week, 0) AS "outgoingThisWeek",
				COALESCE(oc.outgoing_this_month, 0) AS "outgoingThisMonth",
				COALESCE(oc.outgoing_all_time, 0) AS "outgoingAllTime",
				COALESCE(cic.incoming_today, 0) AS "childrenIncomingToday",
				COALESCE(cic.incoming_this_week, 0) AS "childrenIncomingThisWeek",
				COALESCE(cic.incoming_this_month, 0) AS "childrenIncomingThisMonth",
				COALESCE(cic.incoming_all_time, 0) AS "childrenIncomingAllTime",
				COALESCE(coc.outgoing_today, 0) AS "childrenOutgoingToday",
				COALESCE(coc.outgoing_this_week, 0) AS "childrenOutgoingThisWeek",
				COALESCE(coc.outgoing_this_month, 0) AS "childrenOutgoingThisMonth",
				COALESCE(coc.outgoing_all_time, 0) AS "childrenOutgoingAllTime"
			FROM groups g
			LEFT JOIN incoming_counts ic
				ON ic.group_id = g.group_id AND NOT ic.is_child
			LEFT JOIN outgoing_counts oc
				ON oc.group_id = g.group_id AND NOT oc.is_child
			LEFT JOIN incoming_counts cic
				ON cic.group_id = g.group_id AND cic.is_child
			LEFT JOIN outgoing_counts coc
				ON coc.group_id = g.group_id AND coc.is_child
			ORDER BY g.group_name->>'en' ASC NULLS LAST, g.group_name->>'am' ASC NULLS LAST;
			`,
			[sectorId, rootUnitId, groupId, from, to],
		);

		return rows.map((row) => ({
			sectorId: row.sectorId,
			sectorName: row.sectorName,
			groupId: row.groupId,
			groupName: row.groupName,
			incoming: this.toPeriodTotals(row, "incoming"),
			outgoing: this.toPeriodTotals(row, "outgoing"),
			childrenTotal: {
				incoming: this.toPeriodTotals(row, "childrenIncoming"),
				outgoing: this.toPeriodTotals(row, "childrenOutgoing"),
			},
		}));
	}

	async getSectorRecordReport(
		sectorId: string,
		unitId: string,
		filters: SectorReportArgs,
	): Promise<SectorRecordReport[]> {
		const groupId = filters.groupId ?? null;
		const from = filters.from ?? null;
		const to = filters.to ?? null;

		const rows = await this.dataSource.query(
			`
			WITH RECURSIVE root_sector AS (
				SELECT
					p.id,
					p.name
				FROM iam.positions p
				WHERE p.id = $1
					AND p.unit_id = $2
					AND p.deleted_at IS NULL
			),
			groups AS (
				SELECT
					root.id AS sector_id,
					root.name AS sector_name,
					child.id AS group_id,
					child.name AS group_name
				FROM root_sector root
				INNER JOIN iam.positions child
					ON child.parent_position_id = root.id
					AND child.unit_id = $2
					AND child.deleted_at IS NULL
				WHERE ($3::uuid IS NULL OR child.id = $3::uuid)
			),
			report_groups AS (
				SELECT
					root.id AS sector_id,
					root.name AS sector_name,
					NULL::uuid AS group_id,
					root.name AS group_name,
					root.id AS position_id
				FROM root_sector root
				WHERE $3::uuid IS NULL

				UNION ALL

				SELECT
					g.sector_id,
					g.sector_name,
					g.group_id,
					g.group_name,
					g.group_id AS position_id
				FROM groups g
			),
			report_positions AS (
				SELECT
					rg.sector_id,
					rg.sector_name,
					rg.group_id,
					rg.group_name,
					rg.position_id,
					0 AS depth
				FROM report_groups rg

				UNION ALL

				SELECT
					parent.sector_id,
					parent.sector_name,
					parent.group_id,
					parent.group_name,
					child.id AS position_id,
					parent.depth + 1 AS depth
				FROM report_positions parent
				INNER JOIN iam.positions child
					ON child.parent_position_id = parent.position_id
					AND child.unit_id = $2
					AND child.deleted_at IS NULL
			),
			outgoing_records AS (
				SELECT
					r.id,
					r.created_at,
					COALESCE(r.initiator_position_id, initiator_ep.position_id) AS position_id
				FROM record.records r
				LEFT JOIN iam.employee_positions initiator_ep
					ON initiator_ep.id = r.initiator_id
				WHERE r.unit_id = $2
			),
			outgoing_counts AS (
				SELECT
					rp.group_id,
					rp.depth > 0 AS is_child,
					COUNT(DISTINCT outgoing_record.id) FILTER (
						WHERE outgoing_record.created_at >= date_trunc('day', now())
					) AS outgoing_today,
					COUNT(DISTINCT outgoing_record.id) FILTER (
						WHERE outgoing_record.created_at >= date_trunc('week', now())
					) AS outgoing_this_week,
					COUNT(DISTINCT outgoing_record.id) FILTER (
						WHERE outgoing_record.created_at >= date_trunc('month', now())
					) AS outgoing_this_month,
					COUNT(DISTINCT outgoing_record.id) AS outgoing_all_time
				FROM report_positions rp
				LEFT JOIN outgoing_records outgoing_record
					ON outgoing_record.position_id = rp.position_id
					AND ($4::date IS NULL OR outgoing_record.created_at >= $4::date)
					AND ($5::date IS NULL OR outgoing_record.created_at < ($5::date + INTERVAL '1 day'))
				GROUP BY rp.group_id, rp.depth > 0
			),
			incoming_counts AS (
				SELECT
					rp.group_id,
					rp.depth > 0 AS is_child,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('day', now())
					) AS incoming_today,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('week', now())
					) AS incoming_this_week,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('month', now())
					) AS incoming_this_month,
					COUNT(DISTINCT ii.id) AS incoming_all_time
				FROM report_positions rp
				LEFT JOIN record.incoming_instances ii
					ON ii.assignee_position_id = rp.position_id
					AND ($4::date IS NULL OR ii.created_at >= $4::date)
					AND ($5::date IS NULL OR ii.created_at < ($5::date + INTERVAL '1 day'))
				GROUP BY rp.group_id, rp.depth > 0
			)
			SELECT
				rg.sector_id AS "sectorId",
				rg.sector_name AS "sectorName",
				rg.group_id AS "groupId",
				rg.group_name AS "groupName",
				COALESCE(ic.incoming_today, 0) AS "incomingToday",
				COALESCE(ic.incoming_this_week, 0) AS "incomingThisWeek",
				COALESCE(ic.incoming_this_month, 0) AS "incomingThisMonth",
				COALESCE(ic.incoming_all_time, 0) AS "incomingAllTime",
				COALESCE(oc.outgoing_today, 0) AS "outgoingToday",
				COALESCE(oc.outgoing_this_week, 0) AS "outgoingThisWeek",
				COALESCE(oc.outgoing_this_month, 0) AS "outgoingThisMonth",
				COALESCE(oc.outgoing_all_time, 0) AS "outgoingAllTime",
				COALESCE(cic.incoming_today, 0) AS "childrenIncomingToday",
				COALESCE(cic.incoming_this_week, 0) AS "childrenIncomingThisWeek",
				COALESCE(cic.incoming_this_month, 0) AS "childrenIncomingThisMonth",
				COALESCE(cic.incoming_all_time, 0) AS "childrenIncomingAllTime",
				COALESCE(coc.outgoing_today, 0) AS "childrenOutgoingToday",
				COALESCE(coc.outgoing_this_week, 0) AS "childrenOutgoingThisWeek",
				COALESCE(coc.outgoing_this_month, 0) AS "childrenOutgoingThisMonth",
				COALESCE(coc.outgoing_all_time, 0) AS "childrenOutgoingAllTime"
			FROM report_groups rg
			LEFT JOIN incoming_counts ic
				ON ic.group_id IS NOT DISTINCT FROM rg.group_id AND NOT ic.is_child
			LEFT JOIN outgoing_counts oc
				ON oc.group_id IS NOT DISTINCT FROM rg.group_id AND NOT oc.is_child
			LEFT JOIN incoming_counts cic
				ON cic.group_id IS NOT DISTINCT FROM rg.group_id AND cic.is_child
			LEFT JOIN outgoing_counts coc
				ON coc.group_id IS NOT DISTINCT FROM rg.group_id AND coc.is_child
			ORDER BY
				rg.group_id IS NOT NULL,
				rg.group_name->>'en' ASC NULLS LAST,
				rg.group_name->>'am' ASC NULLS LAST;
			`,
			[sectorId, unitId, groupId, from, to],
		);

		return rows.map((row) => ({
			sectorId: row.sectorId,
			sectorName: row.sectorName,
			groupId: row.groupId,
			groupName: row.groupName,
			incoming: this.toPeriodTotals(row, "incoming"),
			outgoing: this.toPeriodTotals(row, "outgoing"),
			childrenTotal: {
				incoming: this.toPeriodTotals(row, "childrenIncoming"),
				outgoing: this.toPeriodTotals(row, "childrenOutgoing"),
			},
		}));
	}

	async getSectorRecordReportByPosition(
		positionId: string,
		filters: { from?: string | null; to?: string | null },
	): Promise<SectorRecordReport[]> {
		const from = filters.from ?? null;
		const to = filters.to ?? null;

		const rows = await this.dataSource.query(
			`
			WITH RECURSIVE root_sector AS (
				SELECT
					p.id,
					p.name
				FROM iam.positions p
				WHERE p.id = $1
					AND p.deleted_at IS NULL
			),
			groups AS (
				SELECT
					root.id AS sector_id,
					root.name AS sector_name,
					child.id AS group_id,
					child.name AS group_name
				FROM root_sector root
				INNER JOIN iam.positions child
					ON child.parent_position_id = root.id
					AND child.deleted_at IS NULL
			),
			report_groups AS (
				SELECT
					root.id AS sector_id,
					root.name AS sector_name,
					NULL::uuid AS group_id,
					root.name AS group_name,
					root.id AS position_id
				FROM root_sector root

				UNION ALL

				SELECT
					g.sector_id,
					g.sector_name,
					g.group_id,
					g.group_name,
					g.group_id AS position_id
				FROM groups g
			),
			report_positions AS (
				SELECT
					rg.sector_id,
					rg.sector_name,
					rg.group_id,
					rg.group_name,
					rg.position_id,
					0 AS depth
				FROM report_groups rg

				UNION ALL

				SELECT
					parent.sector_id,
					parent.sector_name,
					parent.group_id,
					parent.group_name,
					child.id AS position_id,
					parent.depth + 1 AS depth
				FROM report_positions parent
				INNER JOIN iam.positions child
					ON child.parent_position_id = parent.position_id
					AND child.deleted_at IS NULL
			),
			outgoing_counts AS (
				SELECT
					rp.group_id,
					rp.depth > 0 AS is_child,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('day', now())
					) AS outgoing_today,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('week', now())
					) AS outgoing_this_week,
					COUNT(DISTINCT r.id) FILTER (
						WHERE r.created_at >= date_trunc('month', now())
					) AS outgoing_this_month,
					COUNT(DISTINCT r.id) AS outgoing_all_time
				FROM report_positions rp
				LEFT JOIN record.records r
					ON r.initiator_position_id = rp.position_id
					AND ($2::date IS NULL OR r.created_at >= $2::date)
					AND ($3::date IS NULL OR r.created_at < ($3::date + INTERVAL '1 day'))
				GROUP BY rp.group_id, rp.depth > 0
			),
			incoming_counts AS (
				SELECT
					rp.group_id,
					rp.depth > 0 AS is_child,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('day', now())
					) AS incoming_today,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('week', now())
					) AS incoming_this_week,
					COUNT(DISTINCT ii.id) FILTER (
						WHERE ii.created_at >= date_trunc('month', now())
					) AS incoming_this_month,
					COUNT(DISTINCT ii.id) AS incoming_all_time
				FROM report_positions rp
				LEFT JOIN record.incoming_instances ii
					ON ii.assignee_position_id = rp.position_id
					AND ($2::date IS NULL OR ii.created_at >= $2::date)
					AND ($3::date IS NULL OR ii.created_at < ($3::date + INTERVAL '1 day'))
				GROUP BY rp.group_id, rp.depth > 0
			)
			SELECT
				rg.sector_id AS "sectorId",
				rg.sector_name AS "sectorName",
				rg.group_id AS "groupId",
				rg.group_name AS "groupName",
				COALESCE(ic.incoming_today, 0) AS "incomingToday",
				COALESCE(ic.incoming_this_week, 0) AS "incomingThisWeek",
				COALESCE(ic.incoming_this_month, 0) AS "incomingThisMonth",
				COALESCE(ic.incoming_all_time, 0) AS "incomingAllTime",
				COALESCE(oc.outgoing_today, 0) AS "outgoingToday",
				COALESCE(oc.outgoing_this_week, 0) AS "outgoingThisWeek",
				COALESCE(oc.outgoing_this_month, 0) AS "outgoingThisMonth",
				COALESCE(oc.outgoing_all_time, 0) AS "outgoingAllTime",
				COALESCE(cic.incoming_today, 0) AS "childrenIncomingToday",
				COALESCE(cic.incoming_this_week, 0) AS "childrenIncomingThisWeek",
				COALESCE(cic.incoming_this_month, 0) AS "childrenIncomingThisMonth",
				COALESCE(cic.incoming_all_time, 0) AS "childrenIncomingAllTime",
				COALESCE(coc.outgoing_today, 0) AS "childrenOutgoingToday",
				COALESCE(coc.outgoing_this_week, 0) AS "childrenOutgoingThisWeek",
				COALESCE(coc.outgoing_this_month, 0) AS "childrenOutgoingThisMonth",
				COALESCE(coc.outgoing_all_time, 0) AS "childrenOutgoingAllTime"
			FROM report_groups rg
			LEFT JOIN incoming_counts ic
				ON ic.group_id IS NOT DISTINCT FROM rg.group_id AND NOT ic.is_child
			LEFT JOIN outgoing_counts oc
				ON oc.group_id IS NOT DISTINCT FROM rg.group_id AND NOT oc.is_child
			LEFT JOIN incoming_counts cic
				ON cic.group_id IS NOT DISTINCT FROM rg.group_id AND cic.is_child
			LEFT JOIN outgoing_counts coc
				ON coc.group_id IS NOT DISTINCT FROM rg.group_id AND coc.is_child
			ORDER BY
				rg.group_id IS NOT NULL,
				rg.group_name->>'en' ASC NULLS LAST,
				rg.group_name->>'am' ASC NULLS LAST;
			`,
			[positionId, from, to],
		);

		return rows.map((row) => ({
			sectorId: row.sectorId,
			sectorName: row.sectorName,
			groupId: row.groupId,
			groupName: row.groupName,
			incoming: this.toPeriodTotals(row, "incoming"),
			outgoing: this.toPeriodTotals(row, "outgoing"),
			childrenTotal: {
				incoming: this.toPeriodTotals(row, "childrenIncoming"),
				outgoing: this.toPeriodTotals(row, "childrenOutgoing"),
			},
		}));
	}

	private toPeriodTotals(
		row: any,
		prefix: "incoming" | "outgoing" | "childrenIncoming" | "childrenOutgoing",
	): RecordPeriodTotals {
		const toNumber = (value: unknown): number => Number(value ?? 0);

		return {
			today: toNumber(row[`${prefix}Today`]),
			thisWeek: toNumber(row[`${prefix}ThisWeek`]),
			thisMonth: toNumber(row[`${prefix}ThisMonth`]),
			allTime: toNumber(row[`${prefix}AllTime`]),
		};
	}

	async incomingReport(user: TCurrentUser) {
		const myPositionId = user.employee.position.id;
		const myEmployeePositionId = user.employee.position.employeePositionId;

		const rawAssignments = await this.dataSource.query(
			`
		WITH RECURSIVE incoming_tree AS (
    -- Root assignments (Level 0)
    SELECT
        fic.*,
        0::integer AS seq
    FROM record.incoming_instances fic
    WHERE fic.assignee_id = $1
       OR (fic.assignee_position_id = $2 AND fic.assignee_id IS NULL)

    UNION ALL

    -- Recursive step (Next Level)
    SELECT
        child.*,
        parent.seq + 1 AS seq
    FROM record.incoming_instances child
    INNER JOIN incoming_tree parent
        ON child.parent_assignment_id = parent.id
)
		SELECT
			fic.seq,
			fic.status,
			ree.id as assigner_employee_id,
			ree.name  AS assigner_employee,
			rp.id as assigner_position_id,
			rp.name   AS assigner_position,
			aee.id as assignee_employee_id,
			aee.name  AS assignee_employee,
			ap.id as assigne_position_id,
			ap.name   AS assignee_position,
			COUNT(*) AS total
		FROM incoming_tree fic
		LEFT JOIN iam.employee_positions rep ON rep.id = fic.assigner_id
		LEFT JOIN iam.employees ree ON ree.id = rep.employee_id
		LEFT JOIN iam.positions rp ON rp.id = rep.position_id
		LEFT JOIN iam.employee_positions aep ON aep.id = fic.assignee_id
		LEFT JOIN iam.employees aee ON aee.id = aep.employee_id
		LEFT JOIN iam.positions ap
			ON ap.id = aep.position_id
			OR ap.id = fic.assignee_position_id
		GROUP BY
			fic.seq,
			fic.status,
			ree.id, rp.id,
			aee.id, ap.id,
			ree.name, rp.name,
			aee.name, ap.name
		ORDER BY fic.seq;
		`,
			[myEmployeePositionId, myPositionId],
		);

		return rawAssignments;
	}
}
