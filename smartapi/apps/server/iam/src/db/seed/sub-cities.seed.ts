import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { seedOrgTypes } from "./org-type.seed";
import { findIdFromSeedByKey } from "./seed-extractor";
import { EOrganizationStatus } from "@/so/utils/enums/statuses/orgnization-status.enum";

// Sub-city names Amharic → English
const subCities = [
	{ am: "ልደታ ክፍለ ከተማ", en: "Lideta Sub City" },
	{ am: "ቂርቆስ ክፍለ ከተማ", en: "Kirkos Sub City" },
	{ am: "ቦሌ ክፍለ ከተማ", en: "Bole Sub City" },
	{ am: "ንፋስ ስልክ ላፍቶ ክፍለ ከተማ", en: "Nifas Silk-Lafto Sub City" },
	{ am: "አራዳ ክፍለ ከተማ", en: "Arada Sub City" },
	{ am: "አቃቂ ቃሊቲ ክፍለ ከተማ", en: "Akaki Kality Sub City" },
	{ am: "አዲስ ከተማ ክፍለ ከተማ", en: "Addis Ketema Sub City" },
	{ am: "ኮልፌ ቀራንዮ ክፍለ ከተማ", en: "Kolfe Keranio Sub City" },
	{ am: "የካ ክፍለ ከተማ", en: "Yeka Sub City" },
	{ am: "ጉለሌ ክፍለ ከተማ", en: "Gullele Sub City" },
	{ am: "ለሚ ኩራ ክፍለ ከተማ", en: "Lemi Kura Sub City" },
];

// Helper function to create safe keys
function toKey(name: string): string {
	return name
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "") // strip accents using Unicode property escapes
		.replace(/\s+/g, "_")
		.replace(/[^a-zA-Z0-9_]/g, "")
		.toLowerCase();
}

// Function that generates the array of organizations
export function generateSubCityOrganizations(
	organizationTypeId: string,
): Organization[] {
	return subCities.map(({ am, en }) => ({
		key: toKey(en), // use English for key
		name: { am, en },
		organizationTypeId,
		status: EOrganizationStatus.ACTIVE,
		isGovernmentOrganization: true,
	}));
}
