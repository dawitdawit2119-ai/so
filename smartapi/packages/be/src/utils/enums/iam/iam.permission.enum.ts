export enum EIamPermissionKey {
	CREATE_ROLE = "can:create:role",
	UPDATE_ROLE = "can:update:role",
	DELETE_ROLE = "can:delete:role",

	UPDATE_PERMISSION = "can:update:permission",
	DELETE_PERMISSION = "can:delete:permission",

	CREATE_ROLE_PERMISSION = "can:create:role_permission",
	DELETE_ROLE_PERMISSION = "can:delete:role_permission",
	VIEW_ROLE_PERMISSION = "can:view:role_permission",

	CREATE_USER_ROLE = "can:create:user_role",
	DELETE_USER_ROLE = "can:delete:user_role",
	VIEW_USER_ROLE = "can:view:user_role",

	CREATE_POSITION_PERMISSION = "can:create:position_permission",
	DELETE_POSITION_PERMISSION = "can:delete:position_permission",
	VIEW_POSITION_PERMISSION = "can:view:position_permission",

	FIND_ALL_ORGANIZATION = "can:find_all:organization",
	UPDATE_ORGANIZATION = "can:update:organization",
	DELETE_ORGANIZATION = "can:delete:organization",

	CREATE_UNIT = "can:create:unit",
	UPDATE_UNIT = "can:update:unit",
	DELETE_UNIT = "can:delete:unit",

	CREATE_DEFAULT_UNIT = "can:create:default_unit",
	UPDATE_DEFAULT_UNIT = "can:update:default_unit",
	DELETE_DEFAULT_UNIT = "can:delete:default_unit",

	CREATE_DEFAULT_POSITION = "can:create:default_position",
	UPDATE_DEFAULT_POSITION = "can:update:default_position",
	DELETE_DEFAULT_POSITION = "can:delete:default_position",

	CREATE_ORGANIZATION_TYPE = "can:create:organization_type",
	UPDATE_ORGANIZATION_TYPE = "can:update:organization_type",
	DELETE_ORGANIZATION_TYPE = "can:delete:organization_type",

	CREATE_UNIT_CONFIGURATION = "can:create:unit_configuration",
	UPDATE_UNIT_CONFIGURATION = "can:update:unit_configuration",
	DELETE_UNIT_CONFIGURATION = "can:delete:unit_configuration",

	// Super unit configuration
	CREATE_SUPER_UNIT_CONFIGURATION = "can:create:super_unit_configuration",
	UPDATE_SUPER_UNIT_CONFIGURATION = "can:update:super_unit_configuration",
	DELETE_SUPER_UNIT_CONFIGURATION = "can:delete:super_unit_configuration",

	CREATE_SITE = "can:create:site",
	FIND_ALL_SITE = "can:find_all:site",
	UPDATE_SITE = "can:update:site",
	DELETE_SITE = "can:delete:site",

	CREATE_SYSTEM_CONFIGURATION = "can:create:system_configuration",
	UPDATE_SYSTEM_CONFIGURATION = "can:update:system_configuration",
	DELETE_SYSTEM_CONFIGURATION = "can:delete:system_configuration",

	// System setting (site-less, global key/value settings; get is public).
	CREATE_SYSTEM_SETTING = "can:create:system_setting",
	UPDATE_SYSTEM_SETTING = "can:update:system_setting",
	DELETE_SYSTEM_SETTING = "can:delete:system_setting",

	CAN_APPROVE_POSITION = "can:approvePosition",

	CREATE_LOCATION_TYPE = "can:create:location_type",
	UPDATE_LOCATION_TYPE = "can:update:location_type",
	DELETE_LOCATION_TYPE = "can:delete:location_type",

	CREATE_LOCATION = "can:create:location",
	UPDATE_LOCATION = "can:update:location",
	DELETE_LOCATION = "can:delete:location",
}
