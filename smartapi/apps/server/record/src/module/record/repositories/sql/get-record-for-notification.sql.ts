/**
 * Builds the JSON shape consumed by `notificationEventService.sendNotification`
 * for the DISPATCHED_BY_RO event (see `dispatched_by_ro.event.ts`). Only the
 * fields read by the seeded JMESPath / Handlebars expressions are projected.
 *
 * Param: $1 = record id
 */
export const getRecordForNotificationSql = () => `
	SELECT
		r.id AS "id",
		r.unit_id AS "unitId",
		(
			SELECT jsonb_build_object(
				'id', ep_init.id,
				'employee', CASE WHEN e_init.id IS NULL THEN NULL ELSE jsonb_build_object(
					'id', e_init.id,
					'user', CASE WHEN u_init.id IS NULL THEN NULL ELSE jsonb_build_object(
						'id', u_init.id,
						'name', u_init.name
					) END
				) END
			)
			FROM iam.employee_positions ep_init
			LEFT JOIN iam.employees e_init ON e_init.id = ep_init.employee_id
			LEFT JOIN iam.users u_init ON u_init.id = e_init.user_id
			WHERE ep_init.id = r.initiator_id
		) AS "initiator",
		COALESCE((
			SELECT jsonb_agg(jsonb_build_object(
				'id', ru.id,
				'unitId', ru.unit_id
			))
			FROM record.record_receiver_units ru
			WHERE ru.record_id = r.id
		), '[]'::jsonb) AS "receivingUnits",
		COALESCE((
			SELECT jsonb_agg(jsonb_build_object(
				'id', rc.id,
				'user', CASE WHEN cu.id IS NULL THEN NULL ELSE jsonb_build_object(
					'id', cu.id,
					'name', cu.name
				) END
			))
			FROM record.record_collaborators rc
			LEFT JOIN iam.users cu ON cu.id = rc.user_id
			WHERE rc.record_id = r.id
		), '[]'::jsonb) AS "collaborators",
		COALESCE((
			SELECT jsonb_agg(jsonb_build_object(
				'id', rcnt.id,
				'isCurrent', rcnt.is_current,
				'subject', rcnt.subject,
				'receiverEmployees', COALESCE((
					SELECT jsonb_agg(jsonb_build_object(
						'id', rre.id,
						'employeePosition', CASE WHEN ep_re.id IS NULL THEN NULL ELSE jsonb_build_object(
							'id', ep_re.id,
							'employee', CASE WHEN e_re.id IS NULL THEN NULL ELSE jsonb_build_object(
								'id', e_re.id,
								'user', CASE WHEN u_re.id IS NULL THEN NULL ELSE jsonb_build_object(
									'id', u_re.id,
									'name', u_re.name
								) END
							) END
						) END
					))
					FROM record.record_receiver_employees rre
					LEFT JOIN iam.employee_positions ep_re ON ep_re.id = rre.employee_position_id
					LEFT JOIN iam.employees e_re ON e_re.id = ep_re.employee_id
					LEFT JOIN iam.users u_re ON u_re.id = e_re.user_id
					WHERE rre.record_content_id = rcnt.id
				), '[]'::jsonb),
				'receiverPositions', COALESCE((
					SELECT jsonb_agg(jsonb_build_object(
						'id', rrp.id,
						'position', CASE WHEN p_rp.id IS NULL THEN NULL ELSE jsonb_build_object(
							'id', p_rp.id,
							'employeePositions', COALESCE((
								SELECT jsonb_agg(jsonb_build_object(
									'id', ep_rp.id,
									'employee', CASE WHEN e_rp.id IS NULL THEN NULL ELSE jsonb_build_object(
										'id', e_rp.id,
										'user', CASE WHEN u_rp.id IS NULL THEN NULL ELSE jsonb_build_object(
											'id', u_rp.id,
											'name', u_rp.name
										) END
									) END
								))
								FROM iam.employee_positions ep_rp
								LEFT JOIN iam.employees e_rp ON e_rp.id = ep_rp.employee_id
								LEFT JOIN iam.users u_rp ON u_rp.id = e_rp.user_id
								WHERE ep_rp.position_id = p_rp.id
							), '[]'::jsonb)
						) END
					))
					FROM record.record_receiver_positions rrp
					LEFT JOIN iam.positions p_rp ON p_rp.id = rrp.position_id
					WHERE rrp.record_content_id = rcnt.id
				), '[]'::jsonb),
				'ccs', COALESCE((
					SELECT jsonb_agg(jsonb_build_object(
						'id', cc.id,
						'type', cc.cc_type,
						'unitId', cc.unit_id,
						'employeePosition', CASE WHEN ep_cc.id IS NULL THEN NULL ELSE jsonb_build_object(
							'id', ep_cc.id,
							'employee', CASE WHEN e_cc.id IS NULL THEN NULL ELSE jsonb_build_object(
								'id', e_cc.id,
								'user', CASE WHEN u_cc.id IS NULL THEN NULL ELSE jsonb_build_object(
									'id', u_cc.id,
									'name', u_cc.name
								) END
							) END
						) END
					))
					FROM record.record_ccs cc
					LEFT JOIN iam.employee_positions ep_cc ON ep_cc.id = cc.employee_position_id
					LEFT JOIN iam.employees e_cc ON e_cc.id = ep_cc.employee_id
					LEFT JOIN iam.users u_cc ON u_cc.id = e_cc.user_id
					WHERE cc.record_content_id = rcnt.id
				), '[]'::jsonb)
			))
			FROM record.record_contents rcnt
			WHERE rcnt.record_id = r.id
		), '[]'::jsonb) AS "content"
	FROM record.records r
	WHERE r.id = $1
	LIMIT 1
`;
