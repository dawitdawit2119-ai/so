import { In, Repository } from "typeorm";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";

export async function findTemplateSettingsByIds(
	repository: Repository<TemplateSetting>,
	ids: string[],
): Promise<TemplateSetting[]> {
	if (!ids.length) return [];
	return repository.find({ where: { id: In(ids) } });
}

export function mapTemplateSettingCodesById(
	settings: TemplateSetting[],
): Map<string, string> {
	return new Map(settings.map((setting) => [setting.id, setting.code]));
}
