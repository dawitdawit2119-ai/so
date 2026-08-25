import { OrganizationType } from "../../../../../../packages/be/src/entities/iam/organization-structure/organization-type.entity";

export const seedOrgTypes: Partial<OrganizationType>[] = [
	{
		key: "woreda",
		name: {
			am: "ወረዳ",
			en: "Woreda",
		},
		defaultUnits: [
			{
				name: {
					am: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
					en: "Chief Executive Office",
				},
				description: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
				key: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
			},
			{
				name: {
					am: "አስተዳደርና ፋይናንስ ጽ/ቤት",
					en: "Administration and Finance Office",
				},
				description: "አስተዳደርና ፋይናንስ ጽ/ቤት",
				key: "አስተዳደርና ፋይናንስ ጽ/ቤት",
			},
			{
				name: { am: "ፋይናንስ ፅህፈት ቤት", en: "Finance Office" },
				description: "ፋይናንስ ፅህፈት ቤት",
				key: "ፋይናንስ ፅህፈት ቤት",
			},
			{
				name: { am: "ምክር ቤት ጽ/ቤት", en: "Council Office" },
				description: "ምክር ቤት ጽ/ቤት",
				key: "ምክር ቤት ጽ/ቤት",
			},
			{
				name: { am: "አቃቤ ህግ ጽ/ቤት", en: "Prosecutor's Office" },
				description: "አቃቤ ህግ ጽ/ቤት",
				key: "አቃቤ ህግ ጽ/ቤት",
			},
			{
				name: { am: "ሰላምና ፀጥታ ጽ/ቤት", en: "Peace and Security Office" },
				description: "ሰላምና ፀጥታ ጽ/ቤት",
				key: "ሰላምና ፀጥታ ጽ/ቤት",
			},
			{
				name: { am: "ደንብ ማስከበር ጽ/ቤት", en: "Enforcement Office" },
				description: "ደንብ ማስከበር ጽ/ቤት",
				key: "ደንብ ማስከበር ጽ/ቤት",
			},
			{
				name: {
					am: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
					en: "Planning and Development Commission Office",
				},
				description: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
				key: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
			},
			{
				name: { am: "ህብረት ስራ ጽ/ቤት", en: "Cooperative Office" },
				description: "ህብረት ስራ ጽ/ቤት",
				key: "ህብረት ስራ ጽ/ቤት",
			},
			{
				name: { am: "የንግድ ፅ/ቤት", en: "Business Office" },
				description: "የንግድ ፅ/ቤት",
				key: "የንግድ ፅ/ቤት",
			},
			{
				name: {
					am: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
					en: "Rural and Urban Agriculture Office",
				},
				description: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
				key: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
			},
			{
				name: {
					am: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
					en: "Land Development and Administration Office",
				},
				description: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
				key: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
			},
			{
				name: { am: "ደረቅ ቆሻሻ ጽ/ቤት", en: "Solid waste office" },
				description: "ደረቅ ቆሻሻ ጽ/ቤት",
				key: "ደረቅ ቆሻሻ ጽ/ቤት",
			},
			{
				name: { am: "አካባቢ ጥበቃ ጽ/ቤት", en: "Environmental Protection Office" },
				description: "አካባቢ ጥበቃ ጽ/ቤት",
				key: "አካባቢ ጥበቃ ጽ/ቤት",
			},
			{
				name: {
					am: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
					en: "Urban Beautification and Green Development Office",
				},
				description: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
				key: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
			},
			{
				name: {
					am: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
					en: "Public Service Human Resource Management",
				},
				description: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
				key: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
			},
			{
				name: {
					am: "መንግስት ህንጻ ጽ/ቤት",
					en: "Government Building Office",
				},
				description: "መንግስት ህንጻ ጽ/ቤት",
				key: "መንግስት ህንጻ ጽ/ቤት",
			},
			{
				name: {
					am: "ባህልና ቱሪዝም ጽ/ቤት",
					en: "Culture and Tourism Office",
				},
				description: "ባህልና ቱሪዝም ጽ/ቤት",
				key: "ባህልና ቱሪዝም ጽ/ቤት",
			},
			{
				name: {
					am: "ጤና ጽ/ቤት",
					en: "Health Office",
				},
				description: "ጤና ጽ/ቤት",
				key: "ጤና ጽ/ቤት",
			},
			{
				name: {
					am: "ኮሚኒኬሽን ጽ/ቤት",
					en: "Communication Office",
				},
				description: "ኮሚኒኬሽን ጽ/ቤት",
				key: "ኮሚኒኬሽን ጽ/ቤት",
			},
			{
				name: {
					am: "ትምህርት ጽ/ቤት",
					en: "Education Office",
				},
				description: "ትምህርት ጽ/ቤት",
				key: "ትምህርት ጽ/ቤት",
			},
			{
				name: {
					am: "ሴቶችህጻናትና ማህበራዊ",
					en: "Women, Children and Social Affairs Office",
				},
				description: "ሴቶችህጻናትና ማህበራዊ",
				key: "ሴቶችህጻናትና ማህበራዊ",
			},
			{
				name: {
					am: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
					en: "Design and Construction Works Office",
				},
				description: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
				key: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
			},
			{
				name: {
					am: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
					en: "Construction Permit and Supervision Office",
				},
				description: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
				key: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
			},
			{
				name: {
					am: "የቤቶች አስተዳደር ጽ/ቤት",
					en: "Housing Management Office",
				},
				description: "የቤቶች አስተዳደር ጽ/ቤት",
				key: "የቤቶች አስተዳደር ጽ/ቤት",
			},
			{
				name: {
					am: "የወጣቶችና ስፖርት ጽ/ቤት",
					en: "Youth and Sports Office",
				},
				description: "የወጣቶችና ስፖርት ጽ/ቤት",
				key: "የወጣቶችና ስፖርት ጽ/ቤት",
			},
			{
				name: {
					am: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
					en: "Community Participation and Charity Coordination Office",
				},
				description: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
				key: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
			},
			{
				name: {
					am: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
					en: "Innovation and Technology Development Office",
				},
				description: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
				key: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
			},
			{
				name: {
					am: "የቴክኒክና ሙያ ጽ/ቤት",
					en: "Technical and Vocational Office",
				},
				description: "የቴክኒክና ሙያ ጽ/ቤት",
				key: "የቴክኒክና ሙያ ጽ/ቤት",
			},
			{
				name: {
					am: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
					en: "Employment and Industry Development Office",
				},
				description: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
				key: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
			},
			{
				name: {
					am: "የስራና ክህሎት ጽ/ቤት",
					en: "Labor and Skills Office",
				},
				description: "የስራና ክህሎት ጽ/ቤት",
				key: "የስራና ክህሎት ጽ/ቤት",
			},
			{
				name: {
					am: "ኢንዱስትሪ ልማት ጽ/ቤት",
					en: "Industry Development Office",
				},
				description: "ኢንዱስትሪ ልማት ጽ/ቤት",
				key: "ኢንዱስትሪ ልማት ጽ/ቤት",
			},
		],
	},
	{
		key: "subcity",
		name: {
			am: "ክፍለ ከተማ",
			en: "Sub City",
		},
		defaultUnits: [
			{
				name: {
					am: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
					en: "Main Executive Office",
				},
				description: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
				key: "ዋና ስራ አስፈጻሚ ጽ/ቤት",
			},
			{
				name: {
					am: "አስተዳደርና ፋይናንስ ጽ/ቤት",
					en: "Administration and Finance Office",
				},
				description: "አስተዳደርና ፋይናንስ ጽ/ቤት",
				key: "አስተዳደርና ፋይናንስ ጽ/ቤት",
			},
			{
				name: {
					am: "ፋይናንስ ፅህፈት ቤት",
					en: "Finance Office",
				},
				description: "ፋይናንስ ፅህፈት ቤት",
				key: "ፋይናንስ ፅህፈት ቤት",
			},
			{
				name: {
					am: "ምክር ቤት ጽ/ቤት",
					en: "Council Office",
				},
				description: "ምክር ቤት ጽ/ቤት",
				key: "ምክር ቤት ጽ/ቤት",
			},
			{
				name: {
					am: "አቃቤ ህግ ጽ/ቤት",
					en: "Legal Affairs Office",
				},
				description: "አቃቤ ህግ ጽ/ቤት",
				key: "አቃቤ ህግ ጽ/ቤት",
			},
			{
				name: {
					am: "ሰላምና ፀጥታ ጽ/ቤት",
					en: "Peace and Security Office",
				},
				description: "ሰላምና ፀጥታ ጽ/ቤት",
				key: "ሰላምና ፀጥታ ጽ/ቤት",
			},
			{
				name: {
					am: "ደንብ ማስከበር ጽ/ቤት",
					en: "Regulations Enforcement Office",
				},
				description: "ደንብ ማስከበር ጽ/ቤት",
				key: "ደንብ ማስከበር ጽ/ቤት",
			},
			{
				name: {
					am: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
					en: "Planning and Development Commission Office",
				},
				description: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
				key: "ፕላንና ልማት ኮሚሽን ጽ/ቤት",
			},
			{
				name: {
					am: "ህብረት ስራ ጽ/ቤት",
					en: "Community Work Office",
				},
				description: "ህብረት ስራ ጽ/ቤት",
				key: "ህብረት ስራ ጽ/ቤት",
			},
			{
				name: {
					am: "የንግድ ፅ/ቤት",
					en: "Trade Office",
				},
				description: "የንግድ ፅ/ቤት",
				key: "የንግድ ፅ/ቤት",
			},

			{
				name: {
					am: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
					en: "Rural and Urban Agriculture Office",
				},
				description: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
				key: "የአ/ አና ከተማ ግብርና ጽ/ቤት",
			},
			{
				name: {
					am: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
					en: "Land Development and Administration Office",
				},
				description: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
				key: "የመሬት ልማትና አስተዳደር ጽ/ቤት",
			},
			{
				name: { am: "ደረቅ ቆሻሻ ጽ/ቤት", en: "Solid Waste Management Office" },
				description: "ደረቅ ቆሻሻ ጽ/ቤት",
				key: "ደረቅ ቆሻሻ ጽ/ቤት",
			},
			{
				name: { am: "አካባቢ ጥበቃ ጽ/ቤት", en: "Environmental Protection Office" },
				description: "አካባቢ ጥበቃ ጽ/ቤት",
				key: "አካባቢ ጥበቃ ጽ/ቤት",
			},
			{
				name: {
					am: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
					en: "Urban Beautification and Green Development Office",
				},
				description: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
				key: "የከተማ ውበትና አረንጓዴ ልማት ጽ/ቤት",
			},
			{
				name: {
					am: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
					en: "Public Service and Human Resource Management",
				},
				description: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
				key: "ፐብሊክ ሰርቪስ የሰዉ ሀብት አስተዳደር",
			},
			{
				name: { am: "መንግስት ህንጻ ጽ/ቤት", en: "Public Buildings Office" },
				description: "መንግስት ህንጻ ጽ/ቤት",
				key: "መንግስት ህንጻ ጽ/ቤት",
			},
			{
				name: { am: "ባህልና ቱሪዝም ጽ/ቤት", en: "Culture and Tourism Office" },
				description: "ባህልና ቱሪዝም ጽ/ቤት",
				key: "ባህልና ቱሪዝም ጽ/ቤት",
			},
			{
				name: { am: "ጤና ጽ/ቤት", en: "Health Office" },
				description: "ጤና ጽ/ቤት",
				key: "ጤና ጽ/ቤት",
			},
			{
				name: { am: "ኮሚኒኬሽን ጽ/ቤት", en: "Communication Office" },
				description: "ኮሚኒኬሽን ጽ/ቤት",
				key: "ኮሚኒኬሽን ጽ/ቤት",
			},
			{
				name: { am: "ትምህርት ጽ/ቤት", en: "Education Office" },
				description: "ትምህርት ጽ/ቤት",
				key: "ትምህርት ጽ/ቤት",
			},
			{
				name: {
					am: "ሴቶችህጻናትና ማህበራዊ",
					en: "Women, Children and Social Affairs Office",
				},
				description: "ሴቶችህጻናትና ማህበራዊ",
				key: "ሴቶችህጻናትና ማህበራዊ",
			},
			{
				name: {
					am: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
					en: "Design and Construction Works Office",
				},
				description: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
				key: "ዲዛይንና ግንባታ ስራዎች ጽ/ቤት",
			},
			{
				name: {
					am: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
					en: "Construction Permit and Control Office",
				},
				description: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
				key: "የግንባታ ፈቃድና ቁጥጥር ጽ/ቤት",
			},
			{
				name: { am: "የቤቶች አስተዳደር ጽ/ቤት", en: "Housing Management Office" },
				description: "የቤቶች አስተዳደር ጽ/ቤት",
				key: "የቤቶች አስተዳደር ጽ/ቤት",
			},
			{
				name: { am: "የወጣቶችና ስፖርት ጽ/ቤት", en: "Youth and Sports Office" },
				description: "የወጣቶችና ስፖርት ጽ/ቤት",
				key: "የወጣቶችና ስፖርት ጽ/ቤት",
			},
			{
				name: {
					am: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
					en: "Community Participation and Voluntarism Coordination Office",
				},
				description: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
				key: "የህብረተሰብ ተሳትፎና በጎ ፈቃድ ማስተባበሪያ ጽ/ቤት",
			},
			{
				name: {
					am: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
					en: "Innovation and Technology Development Office",
				},
				description: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
				key: "የኢኖቬሽንና ቴክኖሎጂ ልማት ጽ/ቤት",
			},
			{
				name: { am: "የቴክኒክና ሙያ ጽ/ቤት", en: "Technical and Vocational Office" },
				description: "የቴክኒክና ሙያ ጽ/ቤት",
				key: "የቴክኒክና ሙያ ጽ/ቤት",
			},
			{
				name: {
					am: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
					en: "Labor and Industry Development Office",
				},
				description: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
				key: "የስራ ኢን/ኢንዱስትሪ ልማት ጽ/ቤት",
			},
			{
				name: { am: "የስራና ክህሎት ጽ/ቤት", en: "Labor and Skills Office" },
				description: "የስራና ክህሎት ጽ/ቤት",
				key: "የስራና ክህሎት ጽ/ቤት",
			},
			{
				name: { am: "ኢንዱስትሪ ልማት ጽ/ቤት", en: "Industry Development Office" },
				description: "ኢንዱስትሪ ልማት ጽ/ቤት",
				key: "ኢንዱስትሪ ልማት ጽ/ቤት",
			},
		],
	},
	{
		key: "office",
		name: {
			am: "ቢሮ",
			en: "Bureau",
		},
		defaultUnits: [
			{
				name: { am: "ቢሮ", en: "Bureau" },
				description: "ቢሮ",
				key: "ቢሮ",
			},
		],
	},
	{
		key: "branch",
		name: {
			am: "ቅርንጫፍ",
			en: "Branch",
		},
	},
];
