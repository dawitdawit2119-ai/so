import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { Brackets, DataSource, EntityManager, In, Repository } from "typeorm";
import {
	ERecordSendingRuleRecipientType,
	RecordSendingRule,
} from "@/so/entities/record/record/record-sending-rule.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { CreateRecordDto } from "../dtos/record.dto";
import {
	ReplaceRecordSendingRulesDto,
	UpdateRecordSendingRuleDto,
} from "../dtos/record-sending-rule.dto";

const GOVERNED_RECORD_TYPES = new Set<ERecordType>([
	ERecordType.EXTERNAL,
	ERecordType.INTERNAL,
	ERecordType.INTERNAL_MEMO,
	ERecordType.DIRECT,
]);

@Injectable()
export class RecordSendingPolicyService {
	constructor(
		@InjectRepository(RecordSendingRule)
		private readonly ruleRepository: Repository<RecordSendingRule>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {}

	async getRules(unitId: string) {
		return this.ruleRepository.find({
			where: { unitId },
			relations: {
				senderPositionType: true,
				senderPosition: true,
				recipientPositionType: true,
				recipientPosition: true,
			},
			order: { recordType: "ASC", createdAt: "ASC" },
		});
	}

	async deleteRule(unitId: string, ruleId: string) {
		const result = await this.ruleRepository.delete({ id: ruleId, unitId });
		if (!result.affected) {
			throw new NotFoundException("record_sending_rule_not_found");
		}
	}

	async updateRule(
		unitId: string,
		ruleId: string,
		dto: UpdateRecordSendingRuleDto,
	) {
		this.assertIndividualRuleIsValid(dto);
		await this.assertRuleReferencesExist(dto);

		const rule = await this.ruleRepository.findOne({
			where: { id: ruleId, unitId },
		});
		if (!rule) {
			throw new NotFoundException("record_sending_rule_not_found");
		}
		const duplicate = await this.ruleRepository
			.createQueryBuilder("rule")
			.where("rule.unit_id = :unitId", { unitId })
			.andWhere("rule.id <> :ruleId", { ruleId })
			.andWhere(
				"rule.sender_position_type_id IS NOT DISTINCT FROM :senderPositionTypeId",
				{ senderPositionTypeId: dto.senderPositionTypeId ?? null },
			)
			.andWhere(
				"rule.sender_position_id IS NOT DISTINCT FROM :senderPositionId",
				{ senderPositionId: dto.senderPositionId ?? null },
			)
			.andWhere("rule.record_type = :recordType", {
				recordType: dto.recordType,
			})
			.andWhere("rule.recipient_type = :recipientType", {
				recipientType: dto.recipientType,
			})
			.andWhere(
				"rule.recipient_position_type_id IS NOT DISTINCT FROM :recipientPositionTypeId",
				{ recipientPositionTypeId: dto.recipientPositionTypeId ?? null },
			)
			.andWhere(
				"rule.recipient_position_id IS NOT DISTINCT FROM :recipientPositionId",
				{ recipientPositionId: dto.recipientPositionId ?? null },
			)
			.getExists();
		if (duplicate) {
			throw new BadRequestException("record_sending_rule_already_exists");
		}

		return this.ruleRepository.save({
			...rule,
			senderPositionTypeId: dto.senderPositionTypeId ?? null,
			senderPositionId: dto.senderPositionId ?? null,
			recordType: dto.recordType,
			recipientType: dto.recipientType,
			recipientPositionTypeId: dto.recipientPositionTypeId ?? null,
			recipientPositionId: dto.recipientPositionId ?? null,
		});
	}

	async replaceRules(unitId: string, dto: ReplaceRecordSendingRulesDto) {
		if (!GOVERNED_RECORD_TYPES.has(dto.recordType)) {
			throw new BadRequestException(
				"record_type_not_governed_by_sending_rules",
			);
		}
		const hasSenderType = !!dto.senderPositionTypeId;
		const hasSenderPosition = !!dto.senderPositionId;
		if (hasSenderType === hasSenderPosition) {
			throw new BadRequestException("exactly_one_sender_scope_required");
		}
		if (
			dto.recordType === ERecordType.EXTERNAL &&
			((dto.recipientPositionTypeIds?.length ?? 0) ||
				(dto.recipientPositionIds?.length ?? 0))
		) {
			throw new BadRequestException(
				"external_records_only_allow_external_organizations",
			);
		}
		if (
			dto.recordType !== ERecordType.EXTERNAL &&
			dto.allowExternalOrganizations
		) {
			throw new BadRequestException(
				"internal_records_only_allow_position_types",
			);
		}
		if (
			dto.applyToAllRecipients &&
			(dto.allowExternalOrganizations ||
				(dto.recipientPositionTypeIds?.length ?? 0) ||
				(dto.recipientPositionIds?.length ?? 0))
		) {
			throw new BadRequestException("all_recipients_rule_cannot_be_combined");
		}

		const positionTypeIds = [
			...(dto.senderPositionTypeId ? [dto.senderPositionTypeId] : []),
			...(dto.recipientPositionTypeIds ?? []),
		];
		const positionTypes = await this.dataSource
			.getRepository(PositionType)
			.find({
				where: { id: In([...new Set(positionTypeIds)]) },
				select: { id: true },
			});
		if (positionTypes.length !== new Set(positionTypeIds).size) {
			throw new BadRequestException("position_type_not_found");
		}
		const positionIds = [
			...(dto.senderPositionId ? [dto.senderPositionId] : []),
			...(dto.recipientPositionIds ?? []),
		];
		const positions = positionIds.length
			? await this.dataSource.getRepository(Position).find({
					where: { id: In([...new Set(positionIds)]) },
					select: { id: true },
				})
			: [];
		if (positions.length !== new Set(positionIds).size) {
			throw new BadRequestException("position_not_found");
		}

		return this.dataSource.transaction(async (manager) => {
			await manager.getRepository(RecordSendingRule).delete({
				unitId,
				recordType: dto.recordType,
				...(dto.senderPositionTypeId
					? { senderPositionTypeId: dto.senderPositionTypeId }
					: { senderPositionId: dto.senderPositionId }),
			});

			const rules = [...new Set(dto.recipientPositionTypeIds ?? [])].map(
				(recipientPositionTypeId) =>
					manager.getRepository(RecordSendingRule).create({
						unitId,
						senderPositionTypeId: dto.senderPositionTypeId,
						senderPositionId: dto.senderPositionId,
						recordType: dto.recordType,
						recipientType: ERecordSendingRuleRecipientType.POSITION_TYPE,
						recipientPositionTypeId,
					}),
			);
			rules.push(
				...[...new Set(dto.recipientPositionIds ?? [])].map(
					(recipientPositionId) =>
						manager.getRepository(RecordSendingRule).create({
							unitId,
							senderPositionTypeId: dto.senderPositionTypeId,
							senderPositionId: dto.senderPositionId,
							recordType: dto.recordType,
							recipientType: ERecordSendingRuleRecipientType.POSITION_TYPE,
							recipientPositionId,
						}),
				),
			);
			if (dto.allowExternalOrganizations) {
				rules.push(
					manager.getRepository(RecordSendingRule).create({
						unitId,
						senderPositionTypeId: dto.senderPositionTypeId,
						senderPositionId: dto.senderPositionId,
						recordType: dto.recordType,
						recipientType:
							ERecordSendingRuleRecipientType.EXTERNAL_ORGANIZATION,
					}),
				);
			}
			if (dto.applyToAllRecipients) {
				rules.push(
					manager.getRepository(RecordSendingRule).create({
						unitId,
						senderPositionTypeId: dto.senderPositionTypeId,
						senderPositionId: dto.senderPositionId,
						recordType: dto.recordType,
						recipientType: ERecordSendingRuleRecipientType.ALL,
					}),
				);
			}
			return manager.getRepository(RecordSendingRule).save(rules);
		});
	}

	async getAllowedRecordTypes(
		unitId: string,
		senderPositionTypeId?: string,
		senderPositionId?: string,
	) {
		const allowed = new Set<ERecordType>();
		for (const recordType of GOVERNED_RECORD_TYPES) {
			if (
				await this.isRecordTypeAllowed(
					unitId,
					senderPositionTypeId,
					senderPositionId,
					recordType,
				)
			)
				allowed.add(recordType);
		}
		return allowed;
	}

	async getCapabilities(
		unitId: string,
		senderPositionTypeId: string | undefined,
		senderPositionId: string | undefined,
		recordType: ERecordType,
	) {
		if (
			!GOVERNED_RECORD_TYPES.has(recordType) ||
			(!senderPositionTypeId && !senderPositionId)
		) {
			return {
				isAllowed: false,
				recipientPositionTypeIds: [],
				canSendToExternalOrganizations: false,
			};
		}
		const defaultAllow = await this.getDefaultAllow(unitId);
		const rules = await this.findRulesForSender(
			unitId,
			senderPositionTypeId,
			senderPositionId,
		)
			.andWhere("rule.record_type = :recordType", { recordType })
			.select([
				"rule.recipientType",
				"rule.recipientPositionTypeId",
				"rule.recipientPositionId",
			])
			.getMany();
		const allRecipientsException = rules.some(
			(rule) => rule.recipientType === ERecordSendingRuleRecipientType.ALL,
		);
		const externalException = rules.some(
			(rule) =>
				rule.recipientType ===
				ERecordSendingRuleRecipientType.EXTERNAL_ORGANIZATION,
		);
		return {
			isAllowed:
				recordType === ERecordType.EXTERNAL
					? externalException
						? !defaultAllow
						: defaultAllow
					: defaultAllow
						? allRecipientsException
							? false
							: true
						: rules.length > 0,
			allowByDefault: defaultAllow,
			applyToAllRecipients: allRecipientsException,
			recipientPositionTypeIds: rules
				.filter(
					(rule) =>
						rule.recipientType ===
						ERecordSendingRuleRecipientType.POSITION_TYPE,
				)
				.map((rule) => rule.recipientPositionTypeId)
				.filter((id): id is string => !!id),
			recipientPositionIds: rules
				.filter(
					(rule) =>
						rule.recipientType ===
						ERecordSendingRuleRecipientType.POSITION_TYPE,
				)
				.map((rule) => rule.recipientPositionId)
				.filter((id): id is string => !!id),
			canSendToExternalOrganizations: externalException
				? !defaultAllow
				: defaultAllow,
		};
	}

	async assertCanPersist(
		itemData: CreateRecordDto,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		if (!GOVERNED_RECORD_TYPES.has(itemData.recordType)) return;
		await this.assertRecordTypeAllowed(
			user.employee.unitId,
			user.employee.position.positionType?.id,
			user.employee.position.id,
			itemData.recordType,
			manager,
		);

		if (itemData.recordType === ERecordType.EXTERNAL) {
			const hasExternalRecipient = (itemData.receiverList ?? []).some(
				(group) => group.receivers?.length,
			);
			if (!hasExternalRecipient) {
				throw new BadRequestException("external_record_recipient_required");
			}
			return;
		}

		await this.assertRecipientsAllowed({
			unitId: user.employee.unitId,
			senderPositionTypeId: user.employee.position.positionType?.id,
			senderPositionId: user.employee.position.id,
			recordType: itemData.recordType,
			positionIds: itemData.toPositions ?? [],
			employeePositionIds: itemData.toEmployees ?? [],
			manager,
		});
	}

	async assertRecipientsAllowed(input: {
		unitId: string;
		senderPositionTypeId?: string;
		senderPositionId?: string;
		recordType: ERecordType;
		positionIds: string[];
		employeePositionIds: string[];
		manager?: EntityManager;
	}) {
		await this.assertRecordTypeAllowed(
			input.unitId,
			input.senderPositionTypeId,
			input.senderPositionId,
			input.recordType,
			input.manager,
		);
		const recipients = await this.resolveRecipients(
			input.positionIds,
			input.employeePositionIds,
			input.manager,
		);
		if (!recipients.length) {
			throw new BadRequestException("record_recipient_required");
		}
		const defaultAllow = await this.getDefaultAllow(
			input.unitId,
			input.manager,
		);
		const rules = await this.findRulesForSender(
			input.unitId,
			input.senderPositionTypeId,
			input.senderPositionId,
			input.manager,
		)
			.andWhere("rule.record_type = :recordType", {
				recordType: input.recordType,
			})
			.select(["rule.recipientPositionTypeId", "rule.recipientPositionId"])
			.getMany();
		const exceptionTypes = new Set(
			rules.map((rule) => rule.recipientPositionTypeId).filter(Boolean),
		);
		const exceptionPositions = new Set(
			rules.map((rule) => rule.recipientPositionId).filter(Boolean),
		);
		const hasAllException = rules.some(
			(rule) => rule.recipientType === ERecordSendingRuleRecipientType.ALL,
		);
		const disallowed = recipients.some((recipient) => {
			const matches =
				hasAllException ||
				exceptionTypes.has(recipient.positionTypeId) ||
				exceptionPositions.has(recipient.positionId);
			return matches ? defaultAllow : !defaultAllow;
		});
		if (disallowed) {
			throw new BadRequestException(
				"record_recipient_not_allowed_for_sender_position_type",
			);
		}
	}

	async assertRecipientsAllowedForEmployeePosition(input: {
		unitId: string;
		senderEmployeePositionId: string;
		recordType: ERecordType;
		positionIds: string[];
		employeePositionIds: string[];
		manager?: EntityManager;
	}) {
		const em = input.manager ?? this.dataSource.manager;
		const sender = await em.getRepository(EmployeePosition).findOne({
			where: { id: input.senderEmployeePositionId },
			relations: { position: true },
			select: {
				id: true,
				positionId: true,
				position: { positionTypeId: true },
			},
		});
		if (!sender?.position?.positionTypeId) {
			throw new BadRequestException("sender_position_type_required");
		}
		return this.assertRecipientsAllowed({
			...input,
			senderPositionTypeId: sender.position.positionTypeId,
			senderPositionId: sender.positionId,
		});
	}

	async assertRecordTypeAllowedForEmployeePosition(input: {
		unitId: string;
		senderEmployeePositionId: string;
		recordType: ERecordType;
		manager?: EntityManager;
	}) {
		const em = input.manager ?? this.dataSource.manager;
		const sender = await em.getRepository(EmployeePosition).findOne({
			where: { id: input.senderEmployeePositionId },
			relations: { position: true },
			select: {
				id: true,
				positionId: true,
				position: { positionTypeId: true },
			},
		});
		await this.assertRecordTypeAllowed(
			input.unitId,
			sender?.position?.positionTypeId,
			sender?.positionId,
			input.recordType,
			input.manager,
		);
	}

	private async assertRecordTypeAllowed(
		unitId: string,
		senderPositionTypeId: string | undefined,
		senderPositionId: string | undefined,
		recordType: ERecordType,
		manager?: EntityManager,
	) {
		if (!senderPositionTypeId && !senderPositionId) {
			throw new BadRequestException("sender_position_type_required");
		}
		if (
			!(await this.isRecordTypeAllowed(
				unitId,
				senderPositionTypeId,
				senderPositionId,
				recordType,
				manager,
			))
		) {
			throw new BadRequestException(
				"record_type_not_allowed_for_sender_position_type",
			);
		}
	}

	private async isRecordTypeAllowed(
		unitId: string,
		senderPositionTypeId: string | undefined,
		senderPositionId: string | undefined,
		recordType: ERecordType,
		manager?: EntityManager,
	) {
		const defaultAllow = await this.getDefaultAllow(unitId, manager);
		const rules = await this.findRulesForSender(
			unitId,
			senderPositionTypeId,
			senderPositionId,
			manager,
		)
			.andWhere("rule.record_type = :recordType", { recordType })
			.andWhere("rule.recipient_type IN (:...recipientTypes)", {
				recipientTypes:
					recordType === ERecordType.EXTERNAL
						? [
								ERecordSendingRuleRecipientType.ALL,
								ERecordSendingRuleRecipientType.EXTERNAL_ORGANIZATION,
							]
						: defaultAllow
							? [ERecordSendingRuleRecipientType.ALL]
							: [
									ERecordSendingRuleRecipientType.ALL,
									ERecordSendingRuleRecipientType.POSITION_TYPE,
								],
			})
			.getExists();
		return rules ? !defaultAllow : defaultAllow;
	}

	private async getDefaultAllow(unitId: string, manager?: EntityManager) {
		const config = await (manager ?? this.dataSource.manager)
			.getRepository(UnitConfiguration)
			.findOne({
				where: { unitId },
				select: { recordSendingRulesAllowByDefault: true },
			});
		return config?.recordSendingRulesAllowByDefault ?? true;
	}

	private async resolveRecipients(
		positionIds: string[],
		employeePositionIds: string[],
		manager?: EntityManager,
	) {
		const uniquePositionIds = [...new Set(positionIds)];
		const uniqueEmployeePositionIds = [...new Set(employeePositionIds)];
		const em = manager ?? this.dataSource.manager;
		const [positions, employeePositions] = await Promise.all([
			uniquePositionIds.length
				? em.getRepository(Position).find({
						where: { id: In(uniquePositionIds) },
						select: { id: true, positionTypeId: true },
					})
				: [],
			uniqueEmployeePositionIds.length
				? em.getRepository(EmployeePosition).find({
						where: { id: In(uniqueEmployeePositionIds) },
						relations: { position: true },
						select: {
							id: true,
							positionId: true,
							position: { positionTypeId: true },
						},
					})
				: [],
		]);
		if (
			positions.length !== uniquePositionIds.length ||
			employeePositions.length !== uniqueEmployeePositionIds.length
		) {
			throw new BadRequestException("record_recipient_not_found");
		}
		const recipients = [
			...positions.map((position) => ({
				positionId: position.id,
				positionTypeId: position.positionTypeId,
			})),
			...employeePositions.map((employeePosition) => ({
				positionId: employeePosition.positionId,
				positionTypeId: employeePosition.position?.positionTypeId,
			})),
		];
		if (
			recipients.some(
				(recipient) => !recipient.positionId || !recipient.positionTypeId,
			)
		) {
			throw new BadRequestException("record_recipient_position_type_required");
		}
		return recipients as Array<{ positionId: string; positionTypeId: string }>;
	}

	private findRulesForSender(
		unitId: string,
		senderPositionTypeId?: string,
		senderPositionId?: string,
		manager?: EntityManager,
	) {
		return this.getRepository(manager)
			.createQueryBuilder("rule")
			.where("rule.unit_id = :unitId", { unitId })
			.andWhere(
				new Brackets((query) => {
					if (senderPositionTypeId) {
						query.where(
							"rule.sender_position_type_id = :senderPositionTypeId",
							{
								senderPositionTypeId,
							},
						);
					}
					if (senderPositionId) {
						query[senderPositionTypeId ? "orWhere" : "where"](
							"rule.sender_position_id = :senderPositionId",
							{ senderPositionId },
						);
					}
				}),
			);
	}

	private assertIndividualRuleIsValid(dto: UpdateRecordSendingRuleDto) {
		if (!GOVERNED_RECORD_TYPES.has(dto.recordType)) {
			throw new BadRequestException(
				"record_type_not_governed_by_sending_rules",
			);
		}
		if (!!dto.senderPositionTypeId === !!dto.senderPositionId) {
			throw new BadRequestException("exactly_one_sender_scope_required");
		}
		if (
			dto.recipientType ===
			ERecordSendingRuleRecipientType.EXTERNAL_ORGANIZATION
		) {
			if (
				dto.recordType !== ERecordType.EXTERNAL ||
				dto.recipientPositionTypeId ||
				dto.recipientPositionId
			) {
				throw new BadRequestException("invalid_external_recipient_rule");
			}
			return;
		}
		if (dto.recipientType === ERecordSendingRuleRecipientType.ALL) {
			if (dto.recipientPositionTypeId || dto.recipientPositionId) {
				throw new BadRequestException("invalid_all_recipients_rule");
			}
			return;
		}
		if (
			dto.recordType === ERecordType.EXTERNAL ||
			!!dto.recipientPositionTypeId === !!dto.recipientPositionId
		) {
			throw new BadRequestException("exactly_one_recipient_scope_required");
		}
	}

	private async assertRuleReferencesExist(dto: UpdateRecordSendingRuleDto) {
		const positionTypeIds = [
			...(dto.senderPositionTypeId ? [dto.senderPositionTypeId] : []),
			...(dto.recipientPositionTypeId ? [dto.recipientPositionTypeId] : []),
		];
		const positionIds = [
			...(dto.senderPositionId ? [dto.senderPositionId] : []),
			...(dto.recipientPositionId ? [dto.recipientPositionId] : []),
		];
		const uniquePositionTypeIds = [...new Set(positionTypeIds)];
		const uniquePositionIds = [...new Set(positionIds)];
		const [positionTypes, positions] = await Promise.all([
			uniquePositionTypeIds.length
				? this.dataSource.getRepository(PositionType).count({
						where: { id: In(uniquePositionTypeIds) },
					})
				: 0,
			uniquePositionIds.length
				? this.dataSource.getRepository(Position).count({
						where: { id: In(uniquePositionIds) },
					})
				: 0,
		]);
		if (positionTypes !== uniquePositionTypeIds.length) {
			throw new BadRequestException("position_type_not_found");
		}
		if (positions !== uniquePositionIds.length) {
			throw new BadRequestException("position_not_found");
		}
	}

	private getRepository(manager?: EntityManager) {
		return manager?.getRepository(RecordSendingRule) ?? this.ruleRepository;
	}
}
