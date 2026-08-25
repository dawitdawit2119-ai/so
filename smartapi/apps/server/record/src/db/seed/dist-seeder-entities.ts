import * as fs from "fs";
import * as path from "path";
import type { RecordStatus as RecordStatusEntity } from "@/so/entities/record/record/record-status.entity";
import type { RecordTag as RecordTagEntity } from "@/so/entities/record/record/record-tag.entity";
import type { RecordTemplate as RecordTemplateEntity } from "@/so/entities/record/record/record-template.entity";
import type { RecordType as RecordTypeEntity } from "@/so/entities/record/record/record-type.entity";
import type { ResourceType as ResourceTypeEntity } from "@/so/entities/record/template/resource_type.entity";
import type { Template as TemplateEntity } from "@/so/entities/record/template/template.entity";
import type { TemplateConfigSnapshot as TemplateConfigSnapshotEntity } from "@/so/entities/record/template/template_config_snapshot.entity";
import type { TemplateSetting as TemplateSettingEntity } from "@/so/entities/record/template/template_setting.entity";
import type { TemplateSettingValue as TemplateSettingValueEntity } from "@/so/entities/record/template/template_setting_value.entity";

function loadEntity<T>(relativePathWithoutExt: string, exportName: string): T {
	const filePath = path.join(
		process.cwd(),
		"dist/packages/be/src/entities",
		`${relativePathWithoutExt}.js`,
	);
	if (!fs.existsSync(filePath)) {
		throw new Error(
			`Compiled entity not found: ${filePath}. Run "pnpm run build" in apps/server/record first.`,
		);
	}
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const mod = require(filePath);
	return mod[exportName] as T;
}

/** Runtime entity classes from nest build output (must match TypeORM dist metadata). */
export const RecordType = loadEntity<typeof RecordTypeEntity>(
	"record/record/record-type.entity",
	"RecordType",
);
export const RecordTag = loadEntity<typeof RecordTagEntity>(
	"record/record/record-tag.entity",
	"RecordTag",
);
export const RecordStatus = loadEntity<typeof RecordStatusEntity>(
	"record/record/record-status.entity",
	"RecordStatus",
);
export const Template = loadEntity<typeof TemplateEntity>(
	"record/template/template.entity",
	"Template",
);
export const ResourceType = loadEntity<typeof ResourceTypeEntity>(
	"record/template/resource_type.entity",
	"ResourceType",
);
export const RecordTemplate = loadEntity<typeof RecordTemplateEntity>(
	"record/record/record-template.entity",
	"RecordTemplate",
);
export const TemplateSetting = loadEntity<typeof TemplateSettingEntity>(
	"record/template/template_setting.entity",
	"TemplateSetting",
);
export const TemplateSettingValue = loadEntity<
	typeof TemplateSettingValueEntity
>("record/template/template_setting_value.entity", "TemplateSettingValue");
export const TemplateConfigSnapshot = loadEntity<
	typeof TemplateConfigSnapshotEntity
>("record/template/template_config_snapshot.entity", "TemplateConfigSnapshot");
