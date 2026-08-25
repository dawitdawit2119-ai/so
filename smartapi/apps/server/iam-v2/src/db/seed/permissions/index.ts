import { basePermissions } from "./base.permissions";
import { iamPermissions } from "./iam.permissions";
import { recordPermissions } from "./record.permissions";
import { dmsPermissions } from "./dms.permissions";
import { chroniclePermissions } from "./chronicle.permissions";
import { performancePermissions } from "./performance.permissions";

export {
	basePermissions,
	iamPermissions,
	recordPermissions,
	dmsPermissions,
	chroniclePermissions,
	performancePermissions,
};

export const allPermissions = [
	...basePermissions,
	...iamPermissions,
	...recordPermissions,
	...dmsPermissions,
	...chroniclePermissions,
	...performancePermissions,
];
