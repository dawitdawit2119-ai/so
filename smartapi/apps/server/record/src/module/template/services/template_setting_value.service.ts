import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { DeleteResult, Repository } from "typeorm";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateSettingValueRepository } from "../repositories/template_setting_value.repository";
import { TemplateSettingValue } from "@/so/entities/record/template/template_setting_value.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	CreateTemplateSettingValueDto,
	TemplateSettingValueScope,
} from "../dtos/template_setting_value.dto";
import { checkUserPermission } from "@/so/modules/auth/services/permission.guard";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { validateTemplateSettingValueInput } from "../utils/template-setting-registry";
import { TemplateSettingValueHistoryRepository } from "../repositories/template_setting_value_history.repository";
import { TemplateSettingValueChangeType } from "@/so/entities/record/template/template_setting_value_history.entity";
import {
	findTemplateSettingsByIds,
	mapTemplateSettingCodesById,
} from "../utils/template-setting-lookup";
import { consolidateLegacyBulkSettingItems } from "../utils/consolidate-legacy-bulk-settings";

@Injectable()
export class TemplateSettingValueService extends TExtraCrudService<TemplateSettingValue> {
	constructor(
		private readonly templateSettingValueRepository: TemplateSettingValueRepository,
		@InjectRepository(TemplateSetting)
		private readonly templateSettingEntityRepository: Repository<TemplateSetting>,
		private readonly templateSettingValueHistoryRepository: TemplateSettingValueHistoryRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(templateSettingValueRepository, rmsRMQClient);
	}

	private resolveScopeUnitId(
		scope: TemplateSettingValueScope | undefined,
		activeUnitId: string | null | undefined,
		user: TCurrentUser,
	): string | null {
		if (scope === TemplateSettingValueScope.GLOBAL) {
			checkUserPermission(user, [
				ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
			]);
			return null;
		}
		return activeUnitId ?? user.employee?.unitId ?? null;
	}

	private async validateItems(
		items: CreateTemplateSettingValueDto[],
	): Promise<void> {
		const settingIds = [...new Set(items.map((i) => i.templateSettingId))];
		const settings = await findTemplateSettingsByIds(
			this.templateSettingEntityRepository,
			settingIds,
		);
		const codeById = mapTemplateSettingCodesById(settings);

		for (const item of items) {
			if (item.revertToDefault) continue;
			const code = codeById.get(item.templateSettingId);
			if (!code) {
				throw new NotFoundException(
					`template_setting_not_found:${item.templateSettingId}`,
				);
			}
			item.value =
				validateTemplateSettingValueInput({
					code,
					value: item.value,
					resourceId: item.resourceId,
				}) ?? item.value;
		}
	}

	private async findExistingValue(
		templateSettingId: string,
		unitId?: string | null,
	) {
		return this.templateSettingValueRepository.findByTemplateSettingAndUnit(
			templateSettingId,
			unitId,
		);
	}

	private async recordHistoryBeforeChange(options: {
		existing: TemplateSettingValue | null;
		templateSettingId: string;
		unitId?: string | null;
		changedBy: string;
		changeType: TemplateSettingValueChangeType;
	}) {
		if (!options.existing) return;

		await this.templateSettingValueHistoryRepository.insertHistory({
			templateSettingValueId: options.existing.id,
			templateSettingId: options.templateSettingId,
			unitId: options.existing.unitId ?? null,
			value: options.existing.value ?? null,
			resourceId: options.existing.resourceId ?? null,
			changedBy: options.changedBy,
			changeType: options.changeType,
		});
	}

	async create(
		itemData: TemplateSettingValue,
		user: TCurrentUser,
		activeUnitId?: string,
	) {
		const dto = itemData as TemplateSettingValue & {
			scope?: TemplateSettingValueScope;
			revertToDefault?: boolean;
		};
		const unitId = activeUnitId ?? user.employee?.unitId;
		return this.bulkCreate(
			[
				{
					templateSettingId: itemData.templateSettingId,
					value: itemData.value,
					resourceId: itemData.resourceId,
					scope: dto.scope,
					revertToDefault: dto.revertToDefault,
				},
			],
			unitId,
			user,
		).then((rows) => rows[0]);
	}

	async update(_id: string, _itemData: unknown, _user: TCurrentUser) {
		throw new BadRequestException("template_setting_use_bulk_api");
	}

	async delete(_id: string, _user: TCurrentUser): Promise<DeleteResult> {
		throw new BadRequestException("template_setting_use_bulk_or_revert_api");
	}

	async bulkCreate(
		itemData: CreateTemplateSettingValueDto[],
		activeUnitId: string | undefined,
		user: TCurrentUser,
	) {
		const unitId = activeUnitId ?? user.employee?.unitId;
		if (!unitId) {
			throw new BadRequestException("user_unit_not_found");
		}

		const normalizedItems = consolidateLegacyBulkSettingItems(itemData);

		await this.validateItems(normalizedItems);

		const convertedItemData = normalizedItems.map((data) => {
			if (
				data.scope === TemplateSettingValueScope.GLOBAL &&
				data.revertToDefault
			) {
				throw new BadRequestException(
					"template_setting_cannot_revert_global_default",
				);
			}

			const itemUnitId = data.revertToDefault
				? unitId
				: this.resolveScopeUnitId(data.scope, unitId, user);

			if (data.revertToDefault && !itemUnitId) {
				throw new ForbiddenException("template_setting_revert_requires_unit");
			}

			return {
				...data,
				unitId: itemUnitId,
			};
		});

		const results: TemplateSettingValue[] = [];

		for (const data of convertedItemData) {
			if (data.revertToDefault && data.unitId) {
				const existing = await this.findExistingValue(
					data.templateSettingId,
					data.unitId,
				);
				await this.recordHistoryBeforeChange({
					existing,
					templateSettingId: data.templateSettingId,
					unitId: data.unitId,
					changedBy: user.id,
					changeType: TemplateSettingValueChangeType.REVERT,
				});
				await this.templateSettingValueRepository.deleteUnitOverride(
					data.templateSettingId,
					data.unitId,
				);
				continue;
			}

			const existing = await this.findExistingValue(
				data.templateSettingId,
				data.unitId ?? null,
			);
			await this.recordHistoryBeforeChange({
				existing,
				templateSettingId: data.templateSettingId,
				unitId: data.unitId ?? null,
				changedBy: user.id,
				changeType: existing
					? TemplateSettingValueChangeType.UPDATE
					: TemplateSettingValueChangeType.CREATE,
			});

			const saved = await this.templateSettingValueRepository.upsertValue({
				templateSettingId: data.templateSettingId,
				unitId: data.unitId ?? null,
				resourceId: data.resourceId ?? null,
				value: data.value ?? null,
			});
			if (saved) results.push(saved);
		}

		return results;
	}

	async revertUnitOverride(
		templateSettingId: string,
		user: TCurrentUser,
		activeUnitId?: string,
	) {
		const unitId = activeUnitId ?? user.employee?.unitId;
		if (!unitId) {
			throw new BadRequestException("user_unit_not_found");
		}

		const existing = await this.findExistingValue(templateSettingId, unitId);
		await this.recordHistoryBeforeChange({
			existing,
			templateSettingId,
			unitId,
			changedBy: user.id,
			changeType: TemplateSettingValueChangeType.REVERT,
		});

		await this.templateSettingValueRepository.deleteUnitOverride(
			templateSettingId,
			unitId,
		);
		return { reverted: true };
	}

	async getHistory(templateSettingId: string, unitId?: string | null) {
		return this.templateSettingValueHistoryRepository.findByTemplateSettingId(
			templateSettingId,
			unitId,
		);
	}

	async restoreFromHistory(
		templateSettingId: string,
		historyId: string,
		user: TCurrentUser,
		activeUnitId?: string,
	) {
		const unitId = activeUnitId ?? user.employee?.unitId;
		if (!unitId) {
			throw new BadRequestException("user_unit_not_found");
		}

		const historyRow =
			await this.templateSettingValueHistoryRepository.findById(historyId);
		if (!historyRow || historyRow.templateSettingId !== templateSettingId) {
			throw new NotFoundException(
				`template_setting_history_not_found:${historyId}`,
			);
		}

		const targetUnitId = historyRow.unitId ?? null;

		if (targetUnitId === null) {
			checkUserPermission(user, [
				ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
			]);
		} else if (targetUnitId !== unitId) {
			throw new ForbiddenException("template_setting_restore_wrong_unit");
		}

		const settings = await findTemplateSettingsByIds(
			this.templateSettingEntityRepository,
			[templateSettingId],
		);
		const code = settings[0]?.code;
		if (!code) {
			throw new NotFoundException(
				`template_setting_not_found:${templateSettingId}`,
			);
		}

		const restoredValue = validateTemplateSettingValueInput({
			code,
			value: historyRow.value as Record<string, unknown> | null,
			resourceId: historyRow.resourceId,
		});

		const existing = await this.findExistingValue(
			templateSettingId,
			targetUnitId,
		);
		await this.recordHistoryBeforeChange({
			existing,
			templateSettingId,
			unitId: targetUnitId,
			changedBy: user.id,
			changeType: TemplateSettingValueChangeType.RESTORE,
		});

		const saved = await this.templateSettingValueRepository.upsertValue({
			templateSettingId,
			unitId: targetUnitId,
			value: restoredValue ?? null,
			resourceId: historyRow.resourceId ?? null,
		});

		return saved;
	}
}
