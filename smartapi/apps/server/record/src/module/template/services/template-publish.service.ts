import {
	BadRequestException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TemplateRepository } from "../repositories/template.repository";
import { TemplateConfigSnapshotRepository } from "../repositories/template_config_snapshot.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { checkUserPermission } from "@/so/modules/auth/services/permission.guard";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { TemplateSettingValueScope } from "../dtos/template_setting_value.dto";
import {
	applySettingTransforms,
	mergeRawSettings,
	ResolvedTemplateSettingInput,
} from "src/module/record/services/resolve-template-settings";
import {
	getTemplateSettings,
	pickTemplateSettingValue,
} from "../utils/load-template-settings";
import { templateSettingsToResolvedInputs } from "../utils/merge-setting-overrides";
import { TemplateConfigSnapshot } from "@/so/entities/record/template/template_config_snapshot.entity";

@Injectable()
export class TemplatePublishService {
	constructor(
		private readonly templateRepository: TemplateRepository,
		private readonly templateConfigSnapshotRepository: TemplateConfigSnapshotRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		private readonly rmsRMQClient: ClientProxy,
	) {}

	private buildSnapshotConfig(resolvedInputs: ResolvedTemplateSettingInput[]) {
		const { setting, resourceIdsByCode } = mergeRawSettings(resolvedInputs);
		return {
			setting: applySettingTransforms(setting),
			resourceIdsByCode,
		};
	}

	async publish(
		templateId: string,
		user: TCurrentUser,
		scope: TemplateSettingValueScope = TemplateSettingValueScope.UNIT,
	) {
		const template =
			await this.templateRepository.getSettingByTemplateId(templateId);
		if (!template) {
			throw new NotFoundException(`template_not_found:${templateId}`);
		}

		let unitId: string | null = user.employee.unitId;
		if (scope === TemplateSettingValueScope.GLOBAL) {
			checkUserPermission(user, [
				ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
			]);
			unitId = null;
		}

		if (!unitId && scope !== TemplateSettingValueScope.GLOBAL) {
			throw new BadRequestException("user_unit_not_found");
		}

		const resolvedInputs = templateSettingsToResolvedInputs(
			getTemplateSettings(template),
			pickTemplateSettingValue,
			unitId,
		);

		return this.templateConfigSnapshotRepository.createSnapshot({
			templateId,
			unitId,
			config: this.buildSnapshotConfig(resolvedInputs),
			publishedBy: user.id,
		});
	}

	async getPublishedConfig(
		templateId: string,
		unitId: string,
	): Promise<TemplateConfigSnapshot | null> {
		const unitSnapshot =
			await this.templateConfigSnapshotRepository.getLatestVersion(
				templateId,
				unitId,
			);
		if (unitSnapshot) return unitSnapshot;

		return this.templateConfigSnapshotRepository.getLatestVersion(
			templateId,
			null,
		);
	}

	async getPublishHistory(templateId: string, unitId?: string | null) {
		return this.templateConfigSnapshotRepository.listVersions(
			templateId,
			unitId,
		);
	}

	async restorePublishVersion(
		templateId: string,
		version: number,
		user: TCurrentUser,
		scope: TemplateSettingValueScope = TemplateSettingValueScope.UNIT,
	) {
		let unitId: string | null = user.employee.unitId;
		if (scope === TemplateSettingValueScope.GLOBAL) {
			checkUserPermission(user, [
				ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
			]);
			unitId = null;
		}

		const snapshot = await this.templateConfigSnapshotRepository.getByVersion(
			templateId,
			version,
			unitId,
		);
		if (!snapshot) {
			throw new NotFoundException(
				`template_publish_version_not_found:${templateId}:${version}`,
			);
		}

		return this.templateConfigSnapshotRepository.createSnapshot({
			templateId,
			unitId,
			config: snapshot.config,
			publishedBy: user.id,
		});
	}
}
