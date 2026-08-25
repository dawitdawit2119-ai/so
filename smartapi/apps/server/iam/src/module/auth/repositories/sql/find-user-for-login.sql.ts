export const getFindUserForLoginSql = () => `
	WITH target_user AS (
		SELECT u.id, u.created_at
		FROM iam.users u
		WHERE (u.email = $1 OR u.username = $1 OR u.phone_number = $1)
			AND EXISTS (
				SELECT 1
				FROM iam.user_credentials uc
				WHERE uc.user_id = u.id
					AND uc.is_active = true
			)
		ORDER BY u.created_at DESC
		LIMIT 1
	)
	SELECT
		u.id AS "id",
		u.email AS "email",
		u.name AS "name",
		u.user_type AS "userType",
		u.sharepoint_id AS "sharepointId",
		u.status AS "status",
		u.username AS "username",
		u.phone_number AS "phoneNumber",
    u.created_at AS "createdAt",
    u."is_active" AS "isActive",
		u.has_set_password AS "hasSetPassword",
		u.metadata AS "metadata",
		COALESCE((
			SELECT jsonb_agg(
				jsonb_build_object(
					'id', uc.id,
					'password', uc.password,
					'isActive', uc.is_active,
					'userId', uc.user_id
				)
			)
			FROM iam.user_credentials uc
			WHERE uc.user_id = u.id
				AND uc.is_active = true
		), '[]'::jsonb) AS "userCredentials",
		(
			SELECT jsonb_build_object(
				'id', ac.id,
				'isMFARequired', ac.is_mfa_required,
				'userId', ac.user_id
			)
			FROM iam.account_configurations ac
			WHERE ac.user_id = u.id
			ORDER BY ac.created_at DESC
			LIMIT 1
		) AS "accountConfiguration",
		COALESCE((
			SELECT jsonb_agg(
				jsonb_build_object(
					'id', ur.id,
					'userId', ur.user_id,
					'roleId', ur.role_id,
					'role', jsonb_build_object(
						'id', r.id,
						'key', r.key,
						'rolePermissions', COALESCE((
							SELECT jsonb_agg(
								jsonb_build_object(
									'id', rp.id,
									'roleId', rp.role_id,
									'permissionId', rp.permission_id,
									'permission', jsonb_build_object(
										'id', p.id,
										'key', p.key
									)
								)
							)
							FROM iam.role_permissions rp
							LEFT JOIN iam.permissions p ON p.id = rp.permission_id
							WHERE rp.role_id = r.id
						), '[]'::jsonb)
					)
				)
			)
			FROM iam.user_roles ur
			LEFT JOIN iam.roles r ON r.id = ur.role_id
			WHERE ur.user_id = u.id
		), '[]'::jsonb) AS "userRoles",
		COALESCE((
			SELECT jsonb_agg(employee_obj)
			FROM (
				SELECT jsonb_build_object(
					'id', e.id,
					'isCurrent', e.is_current,
					'organizationId', e.organization_id,
					'unitId', e.unit_id,
					'name', e.name,
					'organization', jsonb_build_object(
						'id', o.id,
						'status', o.status
					),
					'employeePositions', COALESCE((
						SELECT jsonb_agg(
							jsonb_build_object(
								'id', ep.id,
								'isCurrent', ep.is_current,
								'isDelegate', ep.is_delegate,
								'startDate', ep.start_date,
								'endDate', ep.end_date,
								'delegatorId', ep.delegator_id,
								'status', ep.status,
								'positionId', ep.position_id,
								'position', jsonb_build_object(
									'id', pos.id,
									'name', pos.name,
									'key', pos.key,
									'rank', pos.rank,
									'projectId', pos.project_id,
									'parentPositionId', pos.parent_position_id,
									'positionPermission', COALESCE((
										SELECT jsonb_agg(
											jsonb_build_object(
												'id', pp.id,
												'positionId', pp.position_id,
												'permission', jsonb_build_object(
													'id', perm.id,
													'key', perm.key,
													'application', CASE
														WHEN app.id IS NULL THEN NULL
														ELSE jsonb_build_object(
															'id', app.id,
															'key', app.key
														)
													END
												)
											)
										)
										FROM iam.position_permissions pp
										LEFT JOIN iam.permissions perm ON perm.id = pp.permission_id
										LEFT JOIN iam.application app ON app.id = perm.application_id
										WHERE pp.position_id = pos.id
									), '[]'::jsonb),
									'positionType', CASE
										WHEN pt.id IS NULL THEN NULL
										ELSE jsonb_build_object(
											'id', pt.id,
											'name', pt.name,
											'key', pt.key,
											'positionTypePermissions', COALESCE((
												SELECT jsonb_agg(
													jsonb_build_object(
														'id', ptp.id,
														'positionTypeId', ptp.position_type_id,
														'permission', jsonb_build_object(
															'id', perm2.id,
															'key', perm2.key,
															'application', CASE
																WHEN app2.id IS NULL THEN NULL
																ELSE jsonb_build_object(
																	'id', app2.id,
																	'key', app2.key
																)
															END
														)
													)
												)
												FROM iam.position_type_permissions ptp
												LEFT JOIN iam.permissions perm2 ON perm2.id = ptp.permission_id
												LEFT JOIN iam.application app2 ON app2.id = perm2.application_id
												WHERE ptp.position_type_id = pt.id
											), '[]'::jsonb)
										)
										END,
									'positionTypes', COALESCE((
										SELECT jsonb_agg(
											jsonb_build_object(
												'id', linked_pt.id,
												'name', linked_pt.name,
												'key', linked_pt.key,
												'isSystem', linked_pt.is_system,
												'unitId', linked_pt.unit_id,
												'positionTypePermissions', COALESCE((
													SELECT jsonb_agg(
														jsonb_build_object(
															'id', linked_ptp.id,
															'positionTypeId', linked_ptp.position_type_id,
															'permission', jsonb_build_object(
																'id', linked_perm.id,
																'key', linked_perm.key
															)
														)
													)
													FROM iam.position_type_permissions linked_ptp
													LEFT JOIN iam.permissions linked_perm ON linked_perm.id = linked_ptp.permission_id
													WHERE linked_ptp.position_type_id = linked_pt.id
												), '[]'::jsonb)
											)
										)
										FROM iam.position_position_types position_type_link
										JOIN iam.position_types linked_pt ON linked_pt.id = position_type_link.position_type_id
										WHERE position_type_link.position_id = pos.id
									), '[]'::jsonb)
								),
								'delegates', COALESCE((
									SELECT jsonb_agg(
										jsonb_build_object(
											'id', d.id,
											'isCurrent', d.is_current,
											'startDate', d.start_date,
											'endDate', d.end_date,
											'delegatorId', d.delegator_id,
											'status', d.status
										)
									)
									FROM iam.employee_positions d
									WHERE d.delegator_id = ep.id
										AND d.is_current = true
										AND d.status = 'APPROVED'
										AND d.start_date < NOW()
										AND (d.end_date IS NULL OR d.end_date > NOW())
								), '[]'::jsonb)
							)
							ORDER BY ep.is_delegate ASC
						)
						FROM iam.employee_positions ep
						LEFT JOIN iam.positions pos ON pos.id = ep.position_id
						LEFT JOIN iam.position_types pt ON pt.id = pos.position_type_id
						WHERE ep.employee_id = e.id
							AND ep.is_current = true
							AND ep.status = 'APPROVED'
							AND ep.start_date <= NOW()
							AND (ep.end_date IS NULL OR ep.end_date >= NOW())
					), '[]'::jsonb)
				) AS employee_obj
				FROM iam.employees e
				JOIN iam.organizations o ON o.id = e.organization_id
				WHERE e.user_id = u.id
					AND e.is_current = true
					AND o.status = $2
			) employee_rows
		), '[]'::jsonb) AS "employee"
	FROM target_user tu
	JOIN iam.users u ON u.id = tu.id
`;
