import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager, In } from "typeorm";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import {
	EPReferredLanguage,
	ERecordCC,
} from "@/so/utils/enums/statuses/record-type.enum";
import { CreateRecordDto, RecordCCDto } from "../module/record/dtos/record.dto";

/** Soft cap so a broad type (e.g. all staff) cannot blow up a letter. */
export const MAX_CC_POSITION_TYPE_EXPANSION = 300;

export type TExpandedCcRow = Pick<
	RecordCCDto,
	| "employeePositionId"
	| "positionId"
	| "unitId"
	| "type"
	| "isForYourReference"
	| "prefix"
	| "suffix"
>;

export type TDelegationCcExpandPayload = {
	cc?: Array<{
		positionId?: string;
		employeePositionId?: string;
		unitId: string;
		type: ERecordCC;
	}>;
	ccPositionTypeIds?: string[];
	toEmployees?: string[];
	preferredLanguage?: string;
};

@Injectable()
export class CcPositionTypeHelper {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {}

	/**
	 * Resolves `ccPositionTypeIds` into concrete internal CC rows (employee positions),
	 * merges them into `itemData.cc`, then clears `ccPositionTypeIds`.
	 */
	async expandCcFromPositionTypes(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		const typeIds = itemData.ccPositionTypeIds ?? [];
		if (typeIds.length === 0) {
			return;
		}

		const uniqueInputs = [...new Set(typeIds.filter(Boolean))];
		if (uniqueInputs.length === 0) {
			throw new BadRequestException("cc_position_type_ids_required");
		}

		const em = manager ?? this.dataSource.manager;
		const organizationId = user.employee.organizationId;
		if (!organizationId) {
			throw new BadRequestException("missing_organization_context");
		}

		const { resolvedIds, positionTypeById } =
			await this.resolveAndValidatePositionTypes(
				em,
				uniqueInputs,
				organizationId,
			);

		const byPositionTypeId = await this.findEmployeePositionsByType(
			em,
			resolvedIds,
			organizationId,
		);

		this.assertEveryTypeHasEmployees(
			resolvedIds,
			byPositionTypeId,
			positionTypeById,
			itemData.preferredLanguage ?? "am",
		);

		const excludeEmployeePositionIds = this.buildExclusionSet(itemData, user);
		const existingCc = itemData.cc ?? [];
		const expanded = this.materializeCcRows(
			resolvedIds,
			byPositionTypeId,
			existingCc,
			excludeEmployeePositionIds,
		);

		if (expanded.length === 0) {
			throw new BadRequestException("cc_position_type_expansion_empty");
		}

		if (expanded.length > MAX_CC_POSITION_TYPE_EXPANSION) {
			throw new BadRequestException(
				`cc_position_type_expansion_too_large:${MAX_CC_POSITION_TYPE_EXPANSION}`,
			);
		}

		itemData.cc = [...existingCc, ...expanded];
		itemData.ccPositionTypeIds = undefined;
	}

	/** Expand for delegation edit payloads that only pass a cc array. */
	async expandDelegationCcFromPositionTypes(
		payload: TDelegationCcExpandPayload,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<void> {
		if (!payload.ccPositionTypeIds?.length) {
			return;
		}

		const stub = {
			cc: (payload.cc ?? []) as RecordCCDto[],
			ccPositionTypeIds: payload.ccPositionTypeIds,
			toEmployees: payload.toEmployees ?? [],
			preferredLanguage: payload.preferredLanguage,
		} as CreateRecordDto;

		await this.expandCcFromPositionTypes(stub, user, manager);
		payload.cc = stub.cc;
		payload.ccPositionTypeIds = undefined;
	}

	/**
	 * Resolves position types to employee display names for PDF preview.
	 * Uses the same employee lookup as create/update expansion.
	 */
	async resolveDisplayNamesFromPositionTypes(
		ccPositionTypeIds: string[],
		user: TCurrentUser,
		options?: {
			lang?: EPReferredLanguage;
			excludeEmployeePositionIds?: Iterable<string>;
			excludeNames?: Iterable<string>;
			manager?: EntityManager;
		},
	): Promise<string[]> {
		const uniqueInputs = [...new Set(ccPositionTypeIds.filter(Boolean))];
		if (uniqueInputs.length === 0) {
			return [];
		}

		const organizationId = user.employee.organizationId;
		if (!organizationId) {
			throw new BadRequestException("missing_organization_context");
		}

		const em = options?.manager ?? this.dataSource.manager;
		const lang = options?.lang ?? "am";

		const { resolvedIds, positionTypeById } =
			await this.resolveAndValidatePositionTypes(
				em,
				uniqueInputs,
				organizationId,
			);

		const byPositionTypeId = await this.findEmployeePositionsByType(
			em,
			resolvedIds,
			organizationId,
		);

		this.assertEveryTypeHasEmployees(
			resolvedIds,
			byPositionTypeId,
			positionTypeById,
			lang,
		);

		const excludeEmployeePositionIds = new Set<string>(
			options?.excludeEmployeePositionIds ?? [],
		);
		const initiatorId =
			user.employee.position.isDelegate && user.employee.position.delegatorId
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;
		if (initiatorId) {
			excludeEmployeePositionIds.add(initiatorId);
		}

		const excludeNames = new Set(
			[...(options?.excludeNames ?? [])]
				.map((n) => n?.trim())
				.filter(Boolean)
				.map((n) => n.toLowerCase()),
		);

		const seenEmployeePositionIds = new Set<string>();
		const seenEmployeeIds = new Set<string>();
		const names: string[] = [];

		for (const typeId of resolvedIds) {
			const matches = byPositionTypeId.get(typeId) ?? [];
			for (const ep of matches) {
				if (!ep.id || !ep.employeeId) continue;
				if (excludeEmployeePositionIds.has(ep.id)) continue;
				if (seenEmployeePositionIds.has(ep.id)) continue;
				if (seenEmployeeIds.has(ep.employeeId)) continue;

				const displayName =
					ep.employee?.name?.[lang] ??
					ep.employee?.name?.am ??
					ep.employee?.name?.en ??
					"";
				if (!displayName) continue;
				if (excludeNames.has(displayName.trim().toLowerCase())) continue;

				seenEmployeePositionIds.add(ep.id);
				seenEmployeeIds.add(ep.employeeId);
				names.push(displayName);
			}
		}

		return names;
	}

	/**
	 * Accepts position type UUIDs or keys (frontend currently sends keys).
	 * Returns canonical UUID ids for employee lookup.
	 */
	private async resolveAndValidatePositionTypes(
		em: EntityManager,
		uniqueInputs: string[],
		organizationId: string,
	): Promise<{
		resolvedIds: string[];
		positionTypeById: Map<string, PositionType>;
	}> {
		const positionTypes = await em.getRepository(PositionType).find({
			where: [{ id: In(uniqueInputs) }, { key: In(uniqueInputs) }],
		});

		const byId = new Map(positionTypes.map((pt) => [pt.id, pt]));
		const byKey = new Map(positionTypes.map((pt) => [pt.key, pt]));

		const unitIdsToCheck = [
			...new Set(
				positionTypes.map((pt) => pt.unitId).filter((id): id is string => !!id),
			),
		];
		const unitsById = new Map<string, Unit>();
		if (unitIdsToCheck.length > 0) {
			const units = await em.getRepository(Unit).find({
				where: { id: In(unitIdsToCheck) },
			});
			for (const unit of units) {
				unitsById.set(unit.id, unit);
			}
		}

		const resolvedIds: string[] = [];
		const positionTypeById = new Map<string, PositionType>();
		const seen = new Set<string>();

		for (const input of uniqueInputs) {
			const positionType = byId.get(input) ?? byKey.get(input);
			if (!positionType) {
				throw new NotFoundException("position_type_not_found");
			}
			if (positionType.unitId) {
				const unit = unitsById.get(positionType.unitId);
				if (!unit || unit.organizationId !== organizationId) {
					throw new BadRequestException("position_type_organization_mismatch");
				}
			}
			if (seen.has(positionType.id)) continue;
			seen.add(positionType.id);
			resolvedIds.push(positionType.id);
			positionTypeById.set(positionType.id, positionType);
		}

		return { resolvedIds, positionTypeById };
	}

	private async findEmployeePositionsByType(
		em: EntityManager,
		uniqueTypeIds: string[],
		organizationId: string,
	): Promise<Map<string, EmployeePosition[]>> {
		const employeePositions = await em
			.getRepository(EmployeePosition)
			.createQueryBuilder("ep")
			.innerJoinAndSelect("ep.position", "position")
			.innerJoinAndSelect(
				"ep.employee",
				"employee",
				"employee.isCurrent = true",
			)
			.where("ep.isCurrent = true")
			.andWhere("ep.status = :status", {
				status: EEmployeePositionStatus.APPROVED,
			})
			.andWhere("position.positionTypeId IN (:...positionTypeIds)", {
				positionTypeIds: uniqueTypeIds,
			})
			.andWhere("position.organizationId = :organizationId", { organizationId })
			.getMany();

		const byPositionTypeId = new Map<string, EmployeePosition[]>();
		for (const ep of employeePositions) {
			const typeId = ep.position?.positionTypeId;
			if (!typeId) continue;
			const list = byPositionTypeId.get(typeId) ?? [];
			list.push(ep);
			byPositionTypeId.set(typeId, list);
		}
		return byPositionTypeId;
	}

	private assertEveryTypeHasEmployees(
		uniqueTypeIds: string[],
		byPositionTypeId: Map<string, EmployeePosition[]>,
		positionTypeById: Map<string, PositionType>,
		lang: string,
	): void {
		for (const typeId of uniqueTypeIds) {
			const matches = byPositionTypeId.get(typeId) ?? [];
			if (matches.length === 0) {
				const positionType = positionTypeById.get(typeId);
				throw new BadRequestException(
					`no_employees_for_position_type:${this.localeName(positionType?.name, lang)}`,
				);
			}
		}
	}

	private buildExclusionSet(
		itemData: CreateRecordDto,
		user: TCurrentUser,
	): Set<string> {
		const excludeEmployeePositionIds = new Set<string>();
		const initiatorId =
			user.employee.position.isDelegate && user.employee.position.delegatorId
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;
		if (initiatorId) {
			excludeEmployeePositionIds.add(initiatorId);
		}
		for (const id of itemData.toEmployees ?? []) {
			if (id) excludeEmployeePositionIds.add(id);
		}
		return excludeEmployeePositionIds;
	}

	private materializeCcRows(
		uniqueTypeIds: string[],
		byPositionTypeId: Map<string, EmployeePosition[]>,
		existingCc: RecordCCDto[],
		excludeEmployeePositionIds: Set<string>,
	): TExpandedCcRow[] {
		const seenEmployeePositionIds = new Set<string>(
			existingCc
				.map((c) => c.employeePositionId)
				.filter((id): id is string => !!id),
		);
		const seenPositionIds = new Set<string>(
			existingCc
				.filter((c) => !c.employeePositionId && c.positionId)
				.map((c) => c.positionId),
		);
		const seenEmployeeIds = new Set<string>();
		const expanded: TExpandedCcRow[] = [];

		for (const typeId of uniqueTypeIds) {
			const matches = byPositionTypeId.get(typeId) ?? [];
			for (const ep of matches) {
				if (!ep.id || !ep.positionId) {
					continue;
				}
				const unitId = ep.unitId ?? ep.position?.unitId;
				if (!unitId) {
					continue;
				}
				if (excludeEmployeePositionIds.has(ep.id)) {
					continue;
				}
				if (seenEmployeePositionIds.has(ep.id)) {
					continue;
				}
				if (seenPositionIds.has(ep.positionId)) {
					continue;
				}
				if (ep.employeeId && seenEmployeeIds.has(ep.employeeId)) {
					continue;
				}

				seenEmployeePositionIds.add(ep.id);
				if (ep.employeeId) {
					seenEmployeeIds.add(ep.employeeId);
				}

				expanded.push({
					employeePositionId: ep.id,
					positionId: ep.positionId,
					unitId,
					type: ERecordCC.INTERNAL,
					isForYourReference: false,
				});
			}
		}

		return expanded;
	}

	private localeName(
		name: { am?: string; en?: string } | undefined,
		lang: string,
	): string {
		if (!name) return "unknown";
		return name[lang as "am" | "en"] || name.en || name.am || "unknown";
	}
}
