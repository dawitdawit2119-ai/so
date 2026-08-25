import { Template } from "@/so/entities/record/template/template.entity";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateSettingValue } from "@/so/entities/record/template/template_setting_value.entity";
import { DataSource, Repository } from "typeorm";
import { DEFAULT_LETTER_TEMPLATE_CODE } from "./template-setting-keys";

const TEMPLATE_SETTING_RELATIONS = {
	templateSettings: {
		templateSettingValues: {
			resource: true,
		},
		resourceType: true,
	},
} as const;

export function pickTemplateSettingValue(
	values: TemplateSettingValue[] | undefined,
	unitId?: string | null,
): TemplateSettingValue | undefined {
	if (!values?.length) return undefined;

	if (unitId) {
		const unitMatches = values.filter((v) => v.unitId === unitId);
		if (unitMatches.length > 0) {
			return pickLatestValue(unitMatches);
		}
	}

	const defaults = values.filter((v) => v.unitId == null);
	return pickLatestValue(defaults);
}

function pickLatestValue(
	values: TemplateSettingValue[],
): TemplateSettingValue | undefined {
	if (values.length === 0) return undefined;
	if (values.length === 1) return values[0];

	return [...values].sort((a, b) => {
		const aTime = a.updatedAt?.getTime() ?? a.createdAt?.getTime() ?? 0;
		const bTime = b.updatedAt?.getTime() ?? b.createdAt?.getTime() ?? 0;
		return bTime - aTime;
	})[0];
}

export async function loadTemplateByCode(
	repoOrDs: Repository<Template> | DataSource,
	templateCode = DEFAULT_LETTER_TEMPLATE_CODE,
): Promise<Template | null> {
	const repo =
		repoOrDs instanceof DataSource
			? repoOrDs.getRepository(Template)
			: repoOrDs;

	return repo.findOne({
		where: { code: templateCode, isActive: true },
		relations: TEMPLATE_SETTING_RELATIONS,
		order: {
			templateSettings: {
				rank: "ASC",
			},
		},
	});
}

export async function loadTemplateById(
	repoOrDs: Repository<Template> | DataSource,
	templateId: string,
): Promise<Template | null> {
	const repo =
		repoOrDs instanceof DataSource
			? repoOrDs.getRepository(Template)
			: repoOrDs;

	return repo.findOne({
		where: { id: templateId, isActive: true },
		relations: TEMPLATE_SETTING_RELATIONS,
		order: {
			templateSettings: {
				rank: "ASC",
			},
		},
	});
}

export function getTemplateSettings(
	template: Template | null | undefined,
): TemplateSetting[] {
	return template?.templateSettings ?? [];
}
