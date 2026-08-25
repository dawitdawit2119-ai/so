import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordSequence } from "@/so/entities/record/record/record-sequence.entity";
import { safeSave } from "@/so/modules/mezgeb";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { convertToEthiopianDate } from "@/so/utils/date-convertor";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordSequenceType } from "@/so/utils/enums/statuses/record-type.enum";
import { getSequenceTypeForRecordType } from "@/so/utils/enums/record/record-type-to-sequence-type.map";
import { referenceNumberFieldBySequenceType } from "@/so/utils/types/iam/reference-number.type";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	EntityManager,
	In,
	IsNull,
	Not,
	Repository,
} from "typeorm";
import {
	AddInternalMemoReferenceNumberDto,
	AddReferenceNumberPrefixDto,
} from "../dtos/unit-configuration.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class UnitConfigurationRepository extends TExtraCrudRepository<UnitConfiguration> {
	constructor(
		@InjectRepository(UnitConfiguration)
		private readonly unitRepo: Repository<UnitConfiguration>,
		private readonly dataSource: DataSource,
	) {
		super(unitRepo, "unitId");
	}

	private hasConfiguredPrefix(
		prefix?: LocaleValidationDto | null,
	): prefix is LocaleValidationDto {
		return Boolean(prefix?.am?.trim() || prefix?.en?.trim());
	}

	private async ensureUnitRecordSequences(
		manager: EntityManager,
		unitId: string,
		recordSequenceTypes: ERecordSequenceType[],
	) {
		const uniqueRecordSequenceTypes = [...new Set(recordSequenceTypes)];

		if (uniqueRecordSequenceTypes.length === 0) {
			return;
		}

		const [currentYear] = await convertToEthiopianDate(Date.now());
		const recordSequenceRepo = manager.getRepository(RecordSequence);
		const existingSequences = await recordSequenceRepo.find({
			where: {
				unitId,
				year: currentYear,
				recordPrefixId: IsNull(),
				recordSequenceType: In(uniqueRecordSequenceTypes),
			},
			select: {
				recordSequenceType: true,
			},
		});
		const existingSequenceTypes = new Set(
			existingSequences.map((sequence) => sequence.recordSequenceType),
		);
		const missingSequences = uniqueRecordSequenceTypes
			.filter(
				(recordSequenceType) => !existingSequenceTypes.has(recordSequenceType),
			)
			.map((recordSequenceType) =>
				recordSequenceRepo.create({
					unitId,
					year: currentYear,
					count: 0,
					recordPrefixId: null,
					recordSequenceType,
				}),
			);

		if (missingSequences.length > 0) {
			await recordSequenceRepo.insert(missingSequences);
		}
	}
	async findUnitConfigurationByUnitId(
		unitId: string,
	): Promise<UnitConfiguration | null> {
		return await this.unitRepo.findOne({
			where: {
				unitId,
			},
		});
	}

	async addExternalReferenceNumberPrefix(
		unitId: string,
		externalReferenceNumberPrefix: LocaleValidationDto,
	) {
		return await this.dataSource.transaction(async (manager) => {
			const unitConfigurationRepo = manager.getRepository(UnitConfiguration);
			const unit = await unitConfigurationRepo.existsBy({ unitId: unitId });
			if (!unit) {
				throw new BadRequestException("Unit not found");
			}

			const item = unitConfigurationRepo.create({
				externalReferenceNumberPrefix: externalReferenceNumberPrefix,
			});

			await safeSave(unitConfigurationRepo, { unitId }, item);

			if (this.hasConfiguredPrefix(externalReferenceNumberPrefix)) {
				await this.ensureUnitRecordSequences(manager, unitId, [
					ERecordSequenceType.EXTERNAL,
				]);
			}

			return item;
		});
	}

	async addInternalMemoReferenceNumberPrefix(
		unitId: string,
		internalMemoReferenceNumberPrefix: LocaleValidationDto,
	) {
		return await this.dataSource.transaction(async (manager) => {
			const unitConfigurationRepo = manager.getRepository(UnitConfiguration);
			const unit = await unitConfigurationRepo.existsBy({ unitId: unitId });
			if (!unit) {
				throw new BadRequestException("Unit not found");
			}

			const item = unitConfigurationRepo.create({
				internalMemoReferenceNumberPrefix: internalMemoReferenceNumberPrefix,
			});

			await safeSave(unitConfigurationRepo, { unitId }, item);

			if (this.hasConfiguredPrefix(internalMemoReferenceNumberPrefix)) {
				await this.ensureUnitRecordSequences(manager, unitId, [
					ERecordSequenceType.INTERNAL_MEMO,
				]);
			}

			return item;
		});
	}

	async addReferenceNumberPrefix(
		unitId: string,
		body: AddReferenceNumberPrefixDto,
	) {
		return await this.dataSource.transaction(async (manager) => {
			const unitConfigurationRepo = manager.getRepository(UnitConfiguration);
			const unit = await unitConfigurationRepo.existsBy({ unitId: unitId });
			if (!unit) {
				throw new BadRequestException("Unit not found");
			}

			const item = unitConfigurationRepo.create({
				referenceNumberPrefix: body.referenceNumberPrefix,
				externalReferenceNumberPrefix: body.externalReferenceNumberPrefix,
				internalMemoReferenceNumberPrefix:
					body.internalMemoReferenceNumberPrefix,
			});

			await safeSave(unitConfigurationRepo, { unitId }, item);

			const recordSequenceTypes: ERecordSequenceType[] = [];

			if (this.hasConfiguredPrefix(body.referenceNumberPrefix)) {
				recordSequenceTypes.push(ERecordSequenceType.INTERNAL);
			}

			if (this.hasConfiguredPrefix(body.externalReferenceNumberPrefix)) {
				recordSequenceTypes.push(ERecordSequenceType.EXTERNAL);
			}

			if (this.hasConfiguredPrefix(body.internalMemoReferenceNumberPrefix)) {
				recordSequenceTypes.push(ERecordSequenceType.INTERNAL_MEMO);
			}

			await this.ensureUnitRecordSequences(
				manager,
				unitId,
				recordSequenceTypes,
			);

			return item;
		});
	}

	async getReferenceNumber(unitId: string) {
		const ref = await this.unitRepo.findOne({
			where: {
				unitId,
			},
			select: {
				referenceNumberPrefix: true,
				externalReferenceNumberPrefix: true,
				internalMemoReferenceNumberPrefix: true,
				canHaveTagBasedReferenceNumber: true,
			},
		});

		const configuredSequenceTypes = [
			this.hasConfiguredPrefix(ref?.referenceNumberPrefix) &&
				ERecordSequenceType.INTERNAL,
			this.hasConfiguredPrefix(ref?.externalReferenceNumberPrefix) &&
				ERecordSequenceType.EXTERNAL,
			this.hasConfiguredPrefix(ref?.internalMemoReferenceNumberPrefix) &&
				ERecordSequenceType.INTERNAL_MEMO,
		].filter((recordSequenceType): recordSequenceType is ERecordSequenceType =>
			Boolean(recordSequenceType),
		);

		// Legacy unit configurations can have prefixes without a sequence row.
		// Ensure the current-year rows exist before returning IDs to the client.
		await this.dataSource.transaction(async (manager) => {
			await this.ensureUnitRecordSequences(
				manager,
				unitId,
				configuredSequenceTypes,
			);
		});

		const [currentYear] = await convertToEthiopianDate(Date.now());

		const sequences = await this.dataSource.getRepository(RecordSequence).find({
			where: {
				unitId,
				year: currentYear,
				recordPrefixId: IsNull(),
			},
		});

		const results: {
			name: string;
			number: LocaleValidationDto | string;
			sequenceId?: string;
			count: number;
			recordPrefixId?: string;
			recordTagId?: string;
			recordTagName?: LocaleValidationDto;
			recordSequenceType?: ERecordSequenceType;
		}[] = [];

		const sequenceByType = new Map(
			sequences.map((sequence) => [sequence.recordSequenceType, sequence]),
		);

		const basePrefixes: {
			name: string;
			number?: LocaleValidationDto | null;
			recordSequenceType: ERecordSequenceType;
			count: number;
			sequenceId?: string;
		}[] = [
			{
				name: "externalReferenceNumberPrefix",
				number: ref?.externalReferenceNumberPrefix,
				recordSequenceType: ERecordSequenceType.EXTERNAL,
				count: sequenceByType.get(ERecordSequenceType.EXTERNAL)?.count ?? 0,
				sequenceId: sequenceByType.get(ERecordSequenceType.EXTERNAL)?.id,
			},
			{
				name: "internalMemoReferenceNumberPrefix",
				number: ref?.internalMemoReferenceNumberPrefix,
				recordSequenceType: ERecordSequenceType.INTERNAL_MEMO,
				count:
					sequenceByType.get(ERecordSequenceType.INTERNAL_MEMO)?.count ?? 0,
				sequenceId: sequenceByType.get(ERecordSequenceType.INTERNAL_MEMO)?.id,
			},
			{
				name: "referenceNumberPrefix",
				number: ref?.referenceNumberPrefix,
				recordSequenceType: ERecordSequenceType.INTERNAL,
				count: sequenceByType.get(ERecordSequenceType.INTERNAL)?.count ?? 0,
				sequenceId: sequenceByType.get(ERecordSequenceType.INTERNAL)?.id,
			},
		];

		for (const prefix of basePrefixes) {
			const number = prefix.number;
			if (!this.hasConfiguredPrefix(number)) {
				continue;
			}

			const sequence = sequenceByType.get(prefix.recordSequenceType);

			results.push({
				name: prefix.name,
				number,
				sequenceId: sequence?.id,
				count: sequence?.count ?? 0,
				recordSequenceType: prefix.recordSequenceType,
			});
		}

		if (!ref?.canHaveTagBasedReferenceNumber) {
			return results;
		}

		const tagPrefixes = await this.dataSource.getRepository(RecordPrefix).find({
			where: {
				unitId,
				recordTagId: Not(IsNull()),
				isForReferenceNumber: true,
			},
			relations: {
				recordTag: true,
			},
			select: {
				id: true,
				name: true,
				recordTagId: true,
				recordTypeKey: true,
				recordTag: {
					id: true,
					name: true,
				},
			},
		});

		if (tagPrefixes.length === 0) {
			return results;
		}

		const prefixIds = tagPrefixes.map((prefix) => prefix.id);
		const tagSequences = await this.dataSource
			.getRepository(RecordSequence)
			.find({
				where: {
					unitId,
					year: currentYear,
					recordPrefixId: In(prefixIds),
				},
			});

		const sequenceByPrefixId = new Map(
			tagSequences.map((sequence) => [sequence.recordPrefixId, sequence]),
		);

		for (const prefix of tagPrefixes) {
			const sequence = sequenceByPrefixId.get(prefix.id);
			const recordSequenceType = getSequenceTypeForRecordType(
				prefix.recordTypeKey,
			);

			results.push({
				name: "tagBasedReferenceNumberPrefix",
				number: prefix.name,
				sequenceId: sequence?.id,
				count: sequence?.count ?? 0,
				recordPrefixId: prefix.id,
				recordTagId: prefix.recordTagId,
				recordTagName: prefix.recordTag?.name,
				recordSequenceType,
			});
		}

		return results;
	}

	async findUnitsWithComplaintEnabled(
		query: QueryParamsDto<UnitConfiguration>,
	) {
		const { skip, take, order } = query;
		const [items, count] = await this.unitRepo.findAndCount({
			where: { canReceiveComplaint: true },
			relations: { unit: true },
			skip,
			take,
			order,
		});
		return { items, count };
	}

	async deleteReferenceNumber(
		unitId: string,
		recordSequenceTypes: ERecordSequenceType[],
	) {
		const uniqueRecordSequenceTypes = [...new Set(recordSequenceTypes)];
		const [currentYear] = await convertToEthiopianDate(Date.now());

		await this.dataSource.transaction(async (manager) => {
			const unit = await manager
				.getRepository(UnitConfiguration)
				.existsBy({ unitId });

			if (!unit) {
				throw new BadRequestException("Unit not found");
			}

			const unitConfigurationRepo = manager.getRepository(UnitConfiguration);
			const updateData = unitConfigurationRepo.create(
				uniqueRecordSequenceTypes.reduce<Partial<UnitConfiguration>>(
					(data, recordSequenceType) => {
						data[referenceNumberFieldBySequenceType[recordSequenceType]] = null;
						return data;
					},
					{},
				),
			);

			await safeSave(unitConfigurationRepo, { unitId }, updateData);

			await safeSave(
				manager.getRepository(RecordSequence),
				{
					unitId,
					year: currentYear,
					recordPrefixId: IsNull(),
					recordSequenceType: In(uniqueRecordSequenceTypes),
				},
				{ count: 0 },
			);
		});

		return;
	}
}
