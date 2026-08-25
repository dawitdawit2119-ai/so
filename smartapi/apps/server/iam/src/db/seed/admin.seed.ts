import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { EOrganizationStatus } from "@/so/utils/enums/statuses/orgnization-status.enum";
import {
	EEmployeeStatus,
	EUserStatus,
	EUserType,
} from "@/so/utils/enums/user.enum";
import { findIdFromSeedByKey } from "./seed-extractor";
import { seedRoles } from "./role.seed";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { DeepPartial } from "typeorm";

export const SuperAdminKey = "tria";

export const superAdminOrganization: Organization = {
	key: SuperAdminKey,
	name: {
		am: "ትሪያ",
		en: "TRIA",
	},
	type: {
		key: "super_admin",
		name: {
			am: "ዋና ተቆጣጣሪ",
			en: "Super Admin",
		},
	},
	status: EOrganizationStatus.ACTIVE,
	isSuperAdmin: true,
	isGovernmentOrganization: false,
	employees: [
		{
			isCurrent: true,
			status: EEmployeeStatus.ACCEPTED,
			name: {
				am: "ሱፐር አድሚን",
				en: "Super Admin",
			},
			user: {
				email: process.env.SUPER_ADMIN_EMAIL ?? "superadmin@tria.com",
				username: "superadmin",
				phoneNumber: process.env.SUPER_ADMIN_PHONE,
				isActive: true,
				userType: EUserType.EMPLOYEE,
				status: EUserStatus.ACCEPTED,
				hasSetPassword: true,
				name: {
					am: "ሱፐር አድሚን",
					en: "Super Admin",
				},
				userCredentials: [
					{
						isActive: true,
						password: process.env.DEFAULT_PASSWORD ?? "password@tria",
					},
				],
			},
		},
	],
};

export const superAdminOrgUnit: DeepPartial<Unit> = {
	name: {
		am: "ሱፐር አድሚን ክፍል",
		en: "Super Admin Unit",
	},
	key: SuperAdminKey,
};
