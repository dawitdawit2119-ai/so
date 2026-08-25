import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import {
	CreateIncomingDto,
	CreateUserDto,
	DevDbConfig,
	DevMinioConfig,
	ERecordMigrationStatus,
	FileInfoMigrationDto,
	IncomingInstanceMigrationDto,
	MigrateIamOrganizationDto,
	MigrateOrganizationFilesDto,
	OutgoingInstanceMigrationDto,
	RecordMigrationDto,
} from "src/module/record/dtos/migration.dto";
import { InjectDataSource } from "@nestjs/typeorm";
import {
	DataSource,
	DeepPartial,
	EntityManager,
	In,
	IsNull,
	Not,
} from "typeorm";
import { Client as MinioClient } from "minio";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { User } from "@/so/entities/iam/user/user.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import {
	ERecordCC,
	ERecordInitiation,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import {
	EMailBoxRecordStatus,
	EOutgoingWorkflowStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { RecordCC } from "@/so/entities/record/record/record-cc.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { FailedMigration } from "@/so/entities/record/record/failed-migrations.entity";
import { EEmployeeStatus, EUserType } from "@/so/utils/enums/user.enum";
import { hashPassword } from "@/so/utils/argon";
import { generateRandomString } from "@/so/utils/random";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";

const { Client: PgClient } = require("pg");

@Injectable()
export class MigrationService {
	constructor(
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly fileUploadService: FileUploadService,
	) {}

	async reRunFailedMigrations() {
		const failedRecords = await this.dataSource
			.getRepository(FailedMigration)
			.find({ where: { status: "FAILED" } });

		if (!failedRecords.length)
			throw new BadRequestException("no_failed_migrations");

		for (const record of failedRecords) {
			try {
				if (record.endpoint === "migrate-incoming-instances") {
					const data: CreateIncomingDto = record.payload;
					let incomingError: any = null;
					let recordsError: any = null;
					try {
						await this.migrateIncomingInstances(data, false);
					} catch (err) {
						incomingError = err;
					}
					try {
						await this.migrateRecords(
							data as unknown as RecordMigrationDto,
							false,
						);
					} catch (err) {
						recordsError = err;
					}
					if (incomingError && recordsError) {
						throw new BadRequestException("both_migrations_failed");
					}
				}
				if (record.endpoint === "migrate-records") {
					const data: RecordMigrationDto = record.payload;
					await this.migrateRecords(data, false);
				}
				if (record.endpoint === "migrate-file-info") {
					const data: any = record.payload;
					await this.migrateRecordFileInfo(
						data.payload.id,
						data.payload.fileInfoDto,
					);
				}
				// If migration succeeds, update status to 'passed'
				await this.dataSource
					.getRepository(FailedMigration)
					.update({ id: record.id }, { status: "passed" });
			} catch (error: any) {
				console.log(error);
				// Optionally log or handle error, but do not update status
			}
		}
	}

	async getFailedRecordsPosition(unitKey: string) {
		try {
			const failedRecords = await this.dataSource
				.getRepository(FailedMigration)
				.find({
					where: {
						status: "FAILED",
						unitKey,
					},
				});

			const { positions, users } = await this.getPositionMetadata(
				this.dataSource.manager,
				unitKey,
			);

			const missingPositions: string[] = [];

			for (const record of failedRecords) {
				if (record.endpoint === "migrate-incoming-instances") {
					const data: CreateIncomingDto = record.payload;

					for (const ii of data.incomingInstances) {
						if (
							!positions.find(
								(p: Position) =>
									p.name.am === ii.assigneePositionKey ||
									p.key === `${unitKey}/${ii.assigneePositionKey}`,
							) &&
							!users.some((u) => u.username === ii.assigneePositionKey)
						) {
							// collect instead of insert
							missingPositions.push(ii.assigneePositionKey);
							positions.push({
								key: ii.assigneePositionKey,
								id: "",
								name: {
									am: ii.assigneePositionKey,
								},
							});
						}

						if (
							!users.some((u) => u.username === ii.assignerUsername) &&
							/^[a-z]/.test(ii.assignerUsername)
						) {
							// collect instead of insert
							missingPositions.push(ii.assignerUsername);
							positions.push({
								key: ii.assignerUsername,
								id: "",
								name: {
									am: ii.assignerUsername,
								},
							});
						}
					}
				}

				if (record.endpoint === "migrate-records") {
					const data: RecordMigrationDto = record.payload;

					for (const ii of data.incomingInstances) {
						if (
							!positions.find(
								(p: Position) =>
									p.name.am === ii.assigneePositionKey ||
									p.key === `${unitKey}/${ii.assigneePositionKey}`,
							) &&
							!users.some((u) => u.username === ii.assigneePositionKey)
						) {
							missingPositions.push(ii.assigneePositionKey);
							positions.push({
								key: ii.assigneePositionKey,
								id: "",
								name: {
									am: ii.assigneePositionKey,
								},
							});
						}
					}

					const receiverPositions = Array.isArray(
						data.content?.[0]?.receiverPositions,
					)
						? data.content?.[0]?.receiverPositions
						: [];

					for (const rp of receiverPositions) {
						if (
							!positions.find(
								(p: Position) =>
									p.name.am === rp || p.key === `${unitKey}/${rp}`,
							) &&
							!users.some((u) => u.username === rp)
						) {
							missingPositions.push(rp);
							positions.push({
								key: rp,
								id: "",
								name: { am: rp },
							});
						}
					}
				}
			}

			// return unique keys
			const uniquePositions = [...new Set(missingPositions)];
			return {
				length: uniquePositions.length,
				positions: uniquePositions.sort(),
			};
		} catch (error: any) {
			console.error(error);
		}
	}

	async getMigrationAnalysis(unitKey: string) {
		const records = await this.dataSource.getRepository(FailedMigration).find({
			where: {
				unitKey,
			},
			select: {
				id: true,
				sharePointeRecordId: true,
				status: true,
				endpoint: true,
			},
		});

		const migratedRecordCounts = await this.dataSource
			.getRepository(Record)
			.count({
				where: {
					unit: {
						key: unitKey,
					},
				},
			});

		const failedRecords = records.filter((fr) => fr.status === "FAILED");
		const resolvedRecords = records.filter((fr) => fr.status === "passed");
		const failedSmartRecordCount = records.filter(
			(fr) => fr.status === "FAILED" && fr.endpoint === "migrate-records",
		)?.length;
		const failedIncomingInstanceCount = records.filter(
			(fr) =>
				fr.status === "FAILED" && fr.endpoint === "migrate-incoming-instances",
		)?.length;
		return {
			failedRecordCounts: failedRecords.length,
			migratedRecordCounts: migratedRecordCounts,
			resolvedRecordCounts: resolvedRecords.length,
			failedSmartRecordCount,
			failedIncomingInstanceCount,
			failedRecordIds: failedRecords?.map((fr) => fr.sharePointeRecordId),
		};
	}

	async getFailedPositionsAndUsers(
		unitKey: string,
		payload: { UserName: string }[],
	) {
		const failedRecords = await this.dataSource
			.getRepository(FailedMigration)
			.find({
				where: { status: "FAILED" },
				select: {
					id: true,
					payload: true,
					sharePointeRecordId: true,
					endpoint: true,
				},
			});

		// const res = await this.dataSource
		// 	.getRepository(User)
		// 	.update({ username: "estifsmart_test" }, { username: "estifsmart" });
		// const res1 = await this.dataSource
		// 	.getRepository(User)
		// 	.update({ email: "estifsmart_test" }, { email: "estifsmart" });

		const { users, positions, unit, units } = await this.getPositionMetadata(
			this.dataSource.manager,
			unitKey,
		);

		const failed: string[] = [];
		const failedPositions: string[] = [];
		for (const u of payload) {
			const user =
				users.find((us) => us.username === u.UserName) ||
				positions.find((p) => p.name.am === u.UserName);

			if (!user && /^[a-z]/.test(u.UserName) && !failed.includes(u.UserName)) {
				failed.push(u.UserName);
				users.push({ username: u.UserName, id: "", name: { am: u.UserName } });
			}

			if (
				!user &&
				!/^[a-z]/.test(u.UserName) &&
				!failedPositions.includes(u.UserName)
			) {
				failedPositions.push(u.UserName);
				positions.push({ key: u.UserName, id: "", name: { am: u.UserName } });
			}
		}

		return {
			failed,
			length: failed.length,
			failedPositions,
			lengthPositions: failedPositions.length,
		};
	}

	async createFailedRecordsPosition(unitKey: string) {
		const failedRecords = await this.dataSource
			.getRepository(FailedMigration)
			.find({
				where: {
					unitKey,
				},
			});

		const { users, positions, unit, units } = await this.getPositionMetadata(
			this.dataSource.manager,
			unitKey,
		);

		for (const record of failedRecords) {
			if (record.endpoint === "migrate-incoming-instances") {
				const data: CreateIncomingDto = record.payload;

				for (const ii of data.incomingInstances) {
					if (
						!positions.find((p: Position) => p.key === ii.assigneePositionKey)
					) {
						await this.dataSource.getRepository(Position).insert({
							key: ii.assigneePositionKey,
							name: {
								am: ii.assigneePositionKey,
								en: ii.assigneePositionKey,
							},
							unitId: unit.id,
							organizationId: positions[0].organizationId,
						});
						positions.push({
							key: ii.assigneePositionKey,
							id: "",
						});
					}
				}
			}

			if (record.endpoint === "migrate-records") {
				const data: RecordMigrationDto = record.payload;

				for (const ii of data.incomingInstances) {
					if (
						!positions.find(
							(p: Position) => p.name.am === ii.assigneePositionKey,
						) &&
						!users.some((u) => u.username === ii.assigneePositionKey) &&
						!/^[a-z]/.test(ii.assigneePositionKey)
					) {
						await this.dataSource.getRepository(Position).insert({
							key: ii.assigneePositionKey,
							name: {
								am: ii.assigneePositionKey,
								en: ii.assigneePositionKey,
							},
							unitId: unit.id,
							organizationId: positions[0].organizationId,
						});
					}
					positions.push({
						key: ii.assigneePositionKey,
						id: "",
						name: { am: ii.assigneePositionKey },
					});
				}

				const receiverPositions = Array.isArray(
					data.content?.[0]?.receiverPositions,
				)
					? data.content?.[0]?.receiverPositions
					: [];

				for (const rp of receiverPositions) {
					if (!positions.find((p: Position) => p.name.am === rp)) {
						await this.dataSource.getRepository(Position).insert({
							key: rp,
							name: {
								am: rp,
								en: rp,
							},
							unitId: unit.id,
							organizationId: positions[0].organizationId,
						});
					}
					positions.push({
						key: rp,
						id: "",
						name: { am: rp },
					});
				}
			}
		}
	}

	async createTestPosition(
		unitKey: string,
		positionName: string,
		users: string[],
	) {
		const positionExists = await this.dataSource
			.getRepository(Position)
			.findOne({ where: { key: positionName } });
		const unit = await this.dataSource
			.getRepository(Unit)
			.findOne({ where: { key: unitKey } });

		let positionId: string = positionExists.id;

		if (!positionId) {
			const pos = this.dataSource.getRepository(Position).create({
				key: positionName,
				name: {
					am: positionName,
					en: positionName,
				},
				unitId: unitKey,
				organizationId: unit.organizationId,
			});
			await this.dataSource.getRepository(Position).insert(pos);
			positionId = pos.id;
		}
	}

	async createFailedRecordsUsers(unitKey: string) {
		const failedRecords = await this.dataSource
			.getRepository(FailedMigration)
			.find({
				where: { status: "FAILED" },
				select: {
					id: true,
					payload: true,
					sharePointeRecordId: true,
					endpoint: true,
				},
			});

		// const res = await this.dataSource
		// 	.getRepository(User)
		// 	.update({ username: "estifsmart_test" }, { username: "estifsmart" });
		// const res1 = await this.dataSource
		// 	.getRepository(User)
		// 	.update({ email: "estifsmart_test" }, { email: "estifsmart" });

		const { users, positions, unit, units } = await this.getPositionMetadata(
			this.dataSource.manager,
			unitKey,
		);

		for (const record of failedRecords) {
			try {
				if (record.endpoint === "migrate-incoming-instances") {
					const data: CreateIncomingDto = record.payload;

					for (const ii of data.incomingInstances) {
						if (
							!users.find((p: User) => p.username === ii.assignerUsername) &&
							/^[a-z]/.test(ii.assignerUsername)
						) {
							await this.dataSource.getRepository(User).save({
								name: {
									am: ii.assignerUsername,
									en: ii.assignerUsername,
								},
								username: ii.assignerUsername,
								userType: EUserType.EMPLOYEE,
								isActive: true,
								email: `${ii.assignerUsername}_test${generateRandomString(4)}`,
								hasSetPassword: true,
								userCredentials: [
									{
										isActive: true,
										password: await hashPassword("password"),
									},
								],
								employee: [
									{
										isCurrent: true,
										name: {
											am: ii.assignerUsername,
											en: ii.assignerUsername,
										},
										status: EEmployeeStatus.ACCEPTED,
										unitId: unit.id,
										employeePositions: [
											{
												positionId: positions.find(
													(p) =>
														p.key ===
														"CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT_&_ADMINISTRATION_BUREAU_001_migrated",
												).id,
											},
										],
									},
								],
							});
							users.push({
								username: ii.assignerUsername,
								id: "",
							});
						}

						if (
							!users.find((p: User) => p.username === ii.assigneeUsername) &&
							/^[a-z]/.test(ii.assigneeUsername)
						) {
							await this.dataSource.getRepository(User).save({
								name: {
									am: ii.assigneeUsername,
									en: ii.assigneeUsername,
								},
								username: ii.assigneeUsername,
								userType: EUserType.EMPLOYEE,
								isActive: true,
								email: `${ii.assigneeUsername}_test${generateRandomString(4)}`,
								hasSetPassword: true,
								userCredentials: [
									{
										isActive: true,
										password: await hashPassword("password"),
									},
								],
								employee: [
									{
										isCurrent: true,
										name: {
											am: ii.assigneeUsername,
											en: ii.assigneeUsername,
										},
										status: EEmployeeStatus.ACCEPTED,
										unitId: unit.id,
										employeePositions: [
											{
												positionId: positions.find(
													(p) =>
														p.key ===
														"CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT_&_ADMINISTRATION_BUREAU_001_migrated",
												).id,
											},
										],
									},
								],
							});
							users.push({
								username: ii.assigneeUsername,
								id: "",
								name: { am: ii.assigneeUsername },
							});
						}
					}
				}

				if (record.endpoint === "migrate-records") {
					const data: RecordMigrationDto = record.payload;

					for (const ii of data.incomingInstances) {
						if (
							!users.find((p: User) => p.username === ii.assigneePositionKey) &&
							/^[a-z]/.test(ii.assigneePositionKey)
						) {
							await this.dataSource.getRepository(User).save({
								name: {
									am: ii.assignerUsername,
									en: ii.assignerUsername,
								},
								username: ii.assignerUsername,
								userType: EUserType.EMPLOYEE,
								isActive: true,
								email: `${ii.assignerUsername}_test${generateRandomString(4)}`,
								hasSetPassword: true,
								userCredentials: [
									{
										isActive: true,
										password: await hashPassword("password"),
									},
								],
								employee: [
									{
										isCurrent: true,
										name: {
											am: ii.assignerUsername,
											en: ii.assignerUsername,
										},
										status: EEmployeeStatus.ACCEPTED,
										unitId: unit.id,
										employeePositions: [
											{
												positionId: positions.find(
													(p) =>
														p.key ===
														"CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT_&_ADMINISTRATION_BUREAU_001_migrated",
												).id,
											},
										],
									},
								],
							});
							users.push({
								username: ii.assigneePositionKey,
								id: "",
								name: { am: ii.assigneePositionKey },
							});
						}

						// if (!users.find((p: User) => p.username === ii.assigneeUsername)) {
						// 	await this.dataSource.getRepository(User).save({
						// 		name: {
						// 			am: ii.assigneeUsername,
						// 			en: ii.assigneeUsername,
						// 		},
						// 		username: ii.assigneeUsername,
						// 		userType: EUserType.EMPLOYEE,
						// 		isActive: true,
						// 		email: `${ii.assigneeUsername}_test${generateRandomString(4)}`,
						// 		hasSetPassword: true,
						// 		userCredentials: [
						// 			{
						// 				isActive: true,
						// 				password: await hashPassword("password"),
						// 			},
						// 		],
						// 		employee: [
						// 			{
						// 				isCurrent: true,
						// 				name: {
						// 					am: ii.assigneeUsername,
						// 					en: ii.assigneeUsername,
						// 				},
						// 				status: EEmployeeStatus.ACCEPTED,
						// 				employeePositions: [
						// 					{
						// 						positionId: positions.find(
						// 							(p) => p.key === ii.assigneePositionKey,
						// 						).id,
						// 					},
						// 				],
						// 			},
						// 		],
						// 	});
						// 	users.push({
						// 		username: ii.assigneeUsername,
						// 		id: "",
						// 	});
						// }
					}

					// const receiverPositions = Array.isArray(data.content?.[0]?.receiverPositions)
					// 	? data.content?.[0]?.receiverPositions
					// 	: [];

					// for (const rp of receiverPositions) {
					// 	if (!positions.find((p: Position) => p.key === rp)) {
					// 		await this.dataSource.getRepository(Position).insert({
					// 			key: rp,
					// 			name: {
					// 				am: rp,
					// 				en: rp,
					// 			},
					// 			unitId: unit.id,
					// 			organizationId: positions[0].organizationId,
					// 		});
					// 	}
					// 	positions.push({
					// key: rp,
					// 		id: "",
					// 	});
					// }
				}
			} catch (error: any) {
				console.error(error);
			}
		}
	}

	async createMockUsersFromAD(unitKey: string, payload: CreateUserDto[]) {
		// for (const u of payload) {
		// 	const user = await this.dataSource.getRepository(User).findOne({
		// 		where: { username: `${u.englishName}_test` },
		// 	});

		// 	await this.dataSource
		// 		.getRepository(User)
		// 		.update({ id: user?.id }, { username: `${u.userName}_test` });
		// }
		return await this.dataSource.transaction(async (manager) => {
			const uniquePayload = payload.filter(
				(p, idx, arr) =>
					arr.findIndex((x) => x.positionKey === p.positionKey) === idx,
			);
			const unit = await manager.getRepository(Unit).save({
				key: unitKey,
				name: {
					am: unitKey,
					en: unitKey,
				},
				positions: uniquePayload.map(
					(p) =>
						({
							key: `${p.positionKey}_test`,
							organizationId: "475bda74-87a1-4799-8749-33cc4e3fee78",
							name: {
								am: p.positionKey,
							},
							rank: 0,
						}) as Position,
				),
			});

			const users = await Promise.all(
				payload.map(async (u) => ({
					name: {
						am: u.amharicName,
						en: u.englishName,
					},
					username: `${u.englishName}_test`,
					userType: EUserType.EMPLOYEE,
					isActive: true,
					email: `${u.englishName}_test`,
					hasSetPassword: true,
					userCredentials: [
						{
							isActive: true,
							password: await hashPassword("password"),
						},
					],
					employee: [
						{
							isCurrent: true,
							name: {
								am: u.amharicName,
								en: u.englishName,
							},
							status: EEmployeeStatus.ACCEPTED,
							employeePositions: [
								{
									positionId: unit.positions.find(
										(p) => p.key === `${u.positionKey}_test`,
									).id,
								},
							],
						},
					],
				})),
			);

			await manager.getRepository(User).save(users);
		});
	}

	async migrateRecordFileInfo(id: string, fileInfoDto: FileInfoMigrationDto) {
		try {
			return await this.dataSource.transaction(async (manager) => {
				const records = await manager.getRepository(Record).find({
					where: { sharepointId: id },
					select: {
						id: true,
						createdAt: true,
						fileInfo: true,
						migratedAt: true,
						content: { id: true },
					},
					relations: { content: true },
					order: {
						migratedAt: "DESC",
					},
				});

				if (!records.length) throw new BadRequestException("record_not_found");

				const record = records[0];
				const otherRecords = records.slice(1);

				if (otherRecords.length)
					await this.deleteRelatedRecords(manager, otherRecords);

				await manager
					.getRepository(Record)
					.update(
						{ id: record.id },
						{ fileInfo: fileInfoDto.fileInfo, updatedAt: record.createdAt },
					);
				if (fileInfoDto.attachments?.length)
					await manager.getRepository(RecordAttachment).insert(
						fileInfoDto.attachments?.map((attachment) => ({
							isCurrent: true,
							recordContentId: record?.content?.[0]?.id,
							sealedFileInfo: attachment,
							fileInfo: attachment,
							uploadedSuccessfully: true,
						})),
					);
			});
		} catch (error: any) {
			await this.dataSource.getRepository(FailedMigration).insert({
				endpoint: "migrate-file-info",
				sharePointeRecordId: id,
				payload: {
					id,
					fileInfoDto,
				} as any,
				exception: error,
			});
			throw error;
		}
	}

	private async deleteRelatedRecords(manager, otherRecords: Record[]) {
		const outgoingHistoryDeleteResult = await manager
			.getRepository(OutgoingHistory)
			.delete({
				recordId: In(otherRecords.map((record) => record.id)),
			});
		console.log(
			`OutgoingHistory deleted: ${outgoingHistoryDeleteResult.affected}`,
		);

		const incomingInstnaceDeleteResult = await manager
			.getRepository(IncomingInstance)
			.delete({
				recordId: In(otherRecords.map((record) => record.id)),
			});
		console.log(
			`IncomingInsntace deleted: ${incomingInstnaceDeleteResult.affected}`,
		);

		const outgoingInstanceDeleteResult = await manager
			.getRepository(OutgoingInstance)
			.delete({
				recordId: In(otherRecords.map((record) => record.id)),
			});
		console.log(
			`OutgoingInstance deleted: ${outgoingInstanceDeleteResult.affected}`,
		);
		const outgoingRecordBoxResult = await manager
			.getRepository(RecordBox)
			.delete({
				recordId: In(otherRecords.map((record) => record.id)),
			});
		console.log(
			`OutgoingRecordBox deleted: ${outgoingRecordBoxResult.affected}`,
		);

		const recordDeleteResult = await manager.getRepository(Record).delete({
			id: In(otherRecords.map((record) => record.id)),
		});
		console.log(`Record deleted: ${recordDeleteResult.affected}`);
	}

	async getFailedMigrations(payload: {
		page: number;
		limit: number;
		endpoint: string;
	}) {
		const [data, count] = await this.dataSource
			.getRepository(FailedMigration)
			.findAndCount({
				skip: payload.page,
				take: payload.limit,
				where: payload.endpoint
					? { endpoint: payload.endpoint, status: "FAILED" }
					: { status: "FAILED" },
				order: {
					createdAt: "DESC",
				},
			});

		return { count, data };
	}

	async runQuery(query: string | string[]) {
		if (Array.isArray(query)) {
			return await Promise.all(query.map((q) => this.dataSource.query(q)));
		}
		return await this.dataSource.query(query);
	}

	async getFailedMigrationIds(payload: {
		page: number;
		limit: number;
		endpoint: string;
	}) {
		const resp = { data: [], count: 0 };
		const [data, count] = await this.dataSource
			.getRepository(FailedMigration)
			.findAndCount({
				select: {
					id: true,
					sharePointeRecordId: true,
				},
				skip: payload.page,
				take: payload.limit,
				where: payload.endpoint
					? { endpoint: payload.endpoint, status: "FAILED" }
					: { status: "FAILED" },
			});

		const [unfinishedRecords, unfinishedCount] = await this.dataSource
			.getRepository(Record)
			.findAndCount({
				where: {
					isMigrated: true,
					fileInfo: IsNull(),
				},
				select: {
					id: true,
					sharepointId: true,
				},
			});

		const mergedData = [...data, ...unfinishedRecords];

		resp.data.push(...mergedData);

		return { count: count + unfinishedCount, data: resp.data };
	}

	async createPositions(
		unitKey: string,
		parentPositionId: string,
		positions: string[],
	) {
		const unit = await this.dataSource
			.getRepository(Unit)
			.findOne({ where: { key: unitKey } });

		if (!unit) throw new BadRequestException("unit_not_found");

		const positionKeys = positions;
		const existingPositions = await this.dataSource
			.getRepository(Position)
			.find({
				where: {
					key: In(positionKeys),
					unitId: unit.id,
				},
				select: { key: true },
			});

		const existingKeys = new Set(existingPositions.map((p) => p.key));
		const newPositions = positions.filter((p) => !existingKeys.has(p));

		if (newPositions.length) {
			await this.dataSource.getRepository(Position).insert(
				newPositions.map((p) => ({
					key: p,
					name: {
						am: p,
						en: p,
					},
					parentPositionId: parentPositionId,
					unitId: unit.id,
					organizationId: unit.organizationId,
				})),
			);
		}
	}

	async createUsers(unitKey: string, positionId: string, userNames: string[]) {
		const unit = await this.dataSource
			.getRepository(Unit)
			.findOne({ where: { key: unitKey } });

		if (!unit) throw new BadRequestException("unit_not_found");

		const existingUsers = await this.dataSource.getRepository(User).find({
			where: {
				username: In(userNames),
			},
			select: { username: true },
		});

		const existingUsernames = new Set(existingUsers.map((u) => u.username));
		const newUsernames = userNames.filter((u) => !existingUsernames.has(u));

		if (newUsernames.length) {
			await this.dataSource.getRepository(User).save(
				await Promise.all(
					newUsernames.map(async (username) => ({
						name: {
							am: username,
							en: username,
						},
						username: username,
						userType: EUserType.EMPLOYEE,
						isActive: true,
						email: `${username}_test${generateRandomString(4)}`,
						hasSetPassword: true,
						userCredentials: [
							{
								isActive: true,
								password: await hashPassword("password"),
							},
						],
						employee: [
							{
								isCurrent: true,
								name: {
									am: username,
									en: username,
								},
								status: EEmployeeStatus.ACCEPTED,
								unitId: unit.id,
								employeePositions: [
									{
										positionId: positionId,
									},
								],
							},
						],
					})),
				),
			);
		}
	}

	async validateRecordMigration(record: RecordMigrationDto) {
		const unitRepo = this.dataSource.getRepository(Unit);
		const userRepo = this.dataSource.getRepository(User);
		const positionRepo = this.dataSource.getRepository(Position);

		const unit = await unitRepo.findOne({
			where: { key: record.unitKey },
		});
		if (!unit) throw new BadRequestException("unit_not_found");

		// --- Collect all usernames ---
		const usernames = [
			record.dispatchedBy,
			record.completedBy,
			record.initiatorId,
			...(record.incomingInstances?.flatMap((instance) => [
				instance.assigneeUsername,
				instance.assignerUsername,
			]) ?? []),
			...((record.content?.[0]?.receiverEmployees as string[]) ?? []),
		].filter(Boolean);

		const uniqueUsernames = Array.from(new Set(usernames));

		// --- Fetch existing users ---
		const existingUsers = await userRepo.find({
			where: { username: In(uniqueUsernames) },
			select: ["username"],
		});
		const existingUsernames = new Set(existingUsers.map((u) => u.username));

		// --- Collect all raw positions (no prefix) ---
		const rawPositions = [
			...((record.content?.[0]?.receiverPositions as string[]) ?? []),
			...(record.content?.[0]?.ccPosition ?? []),
			...(record.incomingInstances?.flatMap((instance) => [
				instance.assigneePositionKey,
			]) ?? []),
		].filter(Boolean);

		const uniquePositions = Array.from(new Set(rawPositions));

		// --- Build actual DB position keys ---
		const allPositionKeys = [
			...uniquePositions.map((p) => `${record.unitKey}/${p}`),
			...uniqueUsernames.map((u) => `${record.unitKey}/${u}`),
		];

		const uniquePositionKeys = Array.from(new Set(allPositionKeys));

		// --- Fetch existing positions from DB ---
		const existingPositions = await positionRepo.find({
			where: { key: In(uniquePositionKeys) },
			select: ["key"],
		});
		const existingPositionKeys = new Set(existingPositions.map((p) => p.key));

		// --- Missing by instances (assigneeUsername not found in either table) ---
		const instanceAssignees =
			record.incomingInstances
				?.map((i) => i.assigneeUsername)
				.filter(Boolean) ?? [];

		const missingByInstances = Array.from(
			new Set(
				instanceAssignees.filter((username) => {
					const positionKey = `${record.unitKey}/${username}`;
					return (
						!existingUsernames.has(username) &&
						!existingPositionKeys.has(positionKey)
					);
				}),
			),
		);

		// --- Missing usernames (not user nor matching position, excluding missingByInstances) ---
		const missingUsernames = Array.from(
			new Set(
				uniqueUsernames.filter((username) => {
					const positionKey = `${record.unitKey}/${username}`;
					return (
						!existingUsernames.has(username) &&
						!existingPositionKeys.has(positionKey) &&
						!missingByInstances.includes(username)
					);
				}),
			),
		);

		// --- Missing positions (not existing position nor matching username, excluding missingByInstances) ---
		const missingPositions = Array.from(
			new Set(
				uniquePositions.filter((position) => {
					const positionKey = `${record.unitKey}/${position}`;
					const username = position; // check if a user exists with same name as position
					return (
						!existingPositionKeys.has(positionKey) &&
						!existingUsernames.has(username) &&
						!missingByInstances.includes(username)
					);
				}),
			),
		);

		// --- Throw validation error if any missing ---
		if (
			missingUsernames.length ||
			missingPositions.length ||
			missingByInstances.length
		) {
			throw new BadRequestException({
				message: "validation_error",
				details: {
					unit,
					missingUsernames,
					missingPositions,
					missingByInstances,
				},
			});
		}
	}

	async migrateRecords(record: RecordMigrationDto, log = true) {
		try {
			return await this.dataSource.transaction(async (manager) => {
				await this.validateRecordMigration(record);
				const { users, positions, unit, units } =
					await this.getPositionMetadata(manager, record.unitKey);

				const {
					getPositionIdByKey,
					getUserIdByUsername,
					getEmployeePositionIdByUsername,
					getUnitByKey,
					getPositionIdByUsername,
				} = this.getUtilFunctions(users, positions, units);

				const outgoingInstances = record.content?.[0].outgoingInstances ?? [];
				const [firstInstance, ...otherInstances] = outgoingInstances;

				const {
					nonSmartCCs,
					ccs,
				}: { nonSmartCCs: string[]; ccs: DeepPartial<RecordCC>[] } =
					this.generateCCsPayload(
						record,
						users,
						getEmployeePositionIdByUsername,
						getPositionIdByUsername,
						getPositionIdByKey,
					);

				const {
					nonSmartOfficeReceivers,
					receiverEmployees,
					receiverPositions,
				} = this.getReceiverEmployeePositions(
					record,
					getEmployeePositionIdByUsername,
					getPositionIdByKey,
					getPositionIdByUsername,
				);

				const newRecord = await buildMigratedRecord(
					manager,
					unit,
					getEmployeePositionIdByUsername,
					nonSmartCCs,
					nonSmartOfficeReceivers,
					receiverEmployees,
					receiverPositions,
					ccs,
					getUnitByKey,
					firstInstance,
					getPositionIdByKey,
				);

				const savedRecord = await manager
					.getRepository(Record)
					.save(newRecord as unknown as Record);

				await this.transformOutgoingInstances(
					manager,
					record,
					outgoingInstances,
					getEmployeePositionIdByUsername,
					savedRecord,
					getUserIdByUsername,
				);

				await this.buildIncomingInstanceHierarchy(
					getEmployeePositionIdByUsername,
					getPositionIdByUsername,
					getPositionIdByKey,
					record,
					savedRecord,
					manager,
					record.unitKey,
				);

				await this.updateFailedMigrationStatus(manager, record.id);
			});
		} catch (error: any) {
			console.error(error);
			if (log)
				await this.dataSource.getRepository(FailedMigration).insert({
					endpoint: "migrate-records",
					sharePointeRecordId: record.id,
					unitKey: record.unitKey,
					payload: record as any,
					exception: error,
				});
			throw error;
		}

		async function buildMigratedRecord(
			manager: EntityManager,
			unit: Unit,
			getEmployeePositionIdByUsername: (username?: string) => string,
			nonSmartCCs: string[],
			nonSmartOfficeReceivers: any[],
			receiverEmployees: any,
			receiverPositions: any,
			ccs: DeepPartial<RecordCC>[],
			getUnitByKey: (unitKey?: string) => Unit,
			firstInstance: OutgoingInstanceMigrationDto,
			getPositionIdByKey: (key?: string, unitKey?: string) => string,
		) {
			return manager.getRepository(Record).create({
				referenceNumber: record.referenceNumber,
				letterNumber: record.letterNumber,
				metadata: record.metadata,
				submittedDate: record.submittedDate,
				amharicSubmittedDate: record.submittedDate
					? await formatEthiopianDateAmharic(
							new Date(record.submittedDate).getTime(),
						)
					: null,
				fileInfo: record.fileInfo,
				dispatchedDate: record.dispatchedDate,
				amharicDispatchedDate: record.dispatchedDate
					? await formatEthiopianDateAmharic(
							new Date(record.dispatchedDate).getTime(),
						)
					: null,
				preferredLanguage: record.preferredLanguage,
				statusKey: record.statusKey,
				isMigrated: true,
				migratedAt: new Date(),
				createdAt: record.createdAt ? new Date(record.createdAt) : new Date(),
				updatedAt: record.createdAt ? new Date(record.createdAt) : new Date(),
				amharicCreatedAt: record.createdAt
					? await formatEthiopianDateAmharic(
							new Date(record.createdAt).getTime(),
						)
					: await formatEthiopianDateAmharic(Date.now()),
				initiationType: ERecordInitiation.SELF,
				isSecured: false,
				recordTypeKey: record.recordTypeKey,
				unitId: unit.id,
				initiatorId: getEmployeePositionIdByUsername(record.initiatorId),
				sharepointId: record.id,
				content: record.content?.map((c: any) => ({
					id: c.id,
					version: c.version,
					subject: c.subject,
					body: c.body,
					sincerelyText: c.sincerelyText,
					headerId: c.header?.id,
					footerId: c.footer?.id,
					sealId: c.seal?.id,
					nonSmartOfficeReceiverCCs: [
						...c.nonSmartOfficeReceiverCCs,
						...nonSmartCCs,
					],
					nonSmartOfficeReceiverEmployeeCCs:
						c.nonSmartOfficeReceiverEmployeeCCs,
					nonSmartOfficeReceivers,
					receiverEmployees,
					receiverPositions,
					ccs,
					recordAttachments: record.attachments?.map((attachment) => ({
						fileInfo: attachment,
						uploadedSuccessfully: true,
						isCurrent: true,
					})),
				})),
				// incomingInstances,
				recordBoxes:
					record.recordTypeKey !== ERecordType.INTERNAL_MEMO
						? [
								{
									unitId: unit.id,
									status: EMailBoxRecordStatus.DRAFT,
									recordTypeKey: record.recordTypeKey,
								},
							]
						: [],
				receivingUnits: record.receivingUnitKeys?.map((ru) => ({
					unitId: getUnitByKey(ru)?.id,
				})),
				outgoingInstances: firstInstance
					? [
							{
								status: firstInstance.taskStatus,
								currentStepId: getPositionIdByKey(firstInstance.currentStepId),
								completedAt: record.completedDate,
								dispatchedAt: record.dispatchedDate,
								completedById: getEmployeePositionIdByUsername(
									record.completedBy,
								),
								dispatchedById: getEmployeePositionIdByUsername(
									record.dispatchedBy,
								),
							},
						]
					: [
							{
								status: EOutgoingWorkflowStatus.FINISHED,
								completedById: getEmployeePositionIdByUsername(
									record.initiatorId,
								),
								completedAt:
									(record.completedDate ?? record.createdAt)
										? new Date(record.completedDate ?? record.createdAt)
										: new Date(),
								dispatchedAt: record.dispatchedDate,
								dispatchedById: getEmployeePositionIdByUsername(
									record.dispatchedBy,
								),
							},
						],
			} as any);
		}
	}

	async updateFailedMigrationStatus(
		manager: EntityManager,
		sharePointeRecordId: string,
	) {
		await manager
			.getRepository(FailedMigration)
			.update({ sharePointeRecordId, status: "FAILED" }, { status: "passed" });
	}

	private async buildIncomingInstanceHierarchyIncoming(
		getEmployeePositionIdByUsername: (username?: string) => string,
		getPositionIdByUsername: (username?: string) => string,
		getPositionIdByKey: (key: string, unitKey: string) => string,
		record: CreateIncomingDto,
		savedRecord: Record,
		manager: EntityManager,
		unitKey: string,
	): Promise<IncomingInstance[]> {
		// Recursive function to build the hierarchy
		const buildHierarchy = async (
			items: IncomingInstanceMigrationDto[],
			parentTempId: number | null = null,
		): Promise<IncomingInstance[]> => {
			const nodes = await Promise.all(
				items
					.filter((i) => (i.parentAssignmentId ?? null) === parentTempId)
					.map(async (i) => {
						const newInstance: any = manager
							.getRepository(IncomingInstance)
							.create({
								createdAt: i.assignedAt ? new Date(i.assignedAt) : new Date(),
								sharepointId: i.id,
								amharicCreatedAt: i.assignedAt
									? await formatEthiopianDateAmharic(
											new Date(i.assignedAt).getTime(),
										)
									: await formatEthiopianDateAmharic(Date.now()),
								status: i.status,
								recordId: savedRecord.id,
								assignerId: await getEmployeePositionIdByUsername(
									i.assignerUsername,
								),
								assigneeId: await getEmployeePositionIdByUsername(
									i.assigneeUsername,
								),
								assigneePositionId:
									(await getPositionIdByKey(i.assigneePositionKey, unitKey)) ??
									(await getPositionIdByUsername(i.assigneeUsername)),
								parentAssignmentId: null, // will be set after saving
								comment: i.comment ?? null,
								isRead: false,
								childAssignments: [], // fill recursively
							} as any);

						// Recursively build children
						newInstance.childAssignments = await buildHierarchy(items, i.id);

						return newInstance;
					}),
			);

			return nodes;
		};

		const tree = await buildHierarchy(record.incomingInstances, null);

		await manager.getRepository(IncomingInstance).save(tree);

		return tree;
	}

	private async buildIncomingInstanceHierarchy(
		getEmployeePositionIdByUsername: (username?: string) => string,
		getPositionIdByUsername: (username?: string) => string,
		getPositionIdByKey: (key: string, unitKey: string) => string,
		record: RecordMigrationDto,
		savedRecord: Record,
		manager: EntityManager,
		unitKey: string,
	): Promise<IncomingInstance[]> {
		const sanitizedInstances = record.incomingInstances.map((i) => {
			if (i.parentAssignmentId === i.id) {
				return { ...i, parentAssignmentId: null }; // self-reference → null
			}
			return i;
		});

		// Recursive function to build the hierarchy
		const buildHierarchy = async (
			items: IncomingInstanceMigrationDto[],
			parentTempId: number | null = null,
		): Promise<IncomingInstance[]> => {
			const nodes = await Promise.all(
				items
					.filter((i) => (i.parentAssignmentId ?? null) === parentTempId)
					.map(async (i) => {
						const newInstance: any = manager
							.getRepository(IncomingInstance)
							.create({
								createdAt: i.assignedAt ? new Date(i.assignedAt) : new Date(),
								amharicCreatedAt: i.assignedAt
									? await formatEthiopianDateAmharic(
											new Date(i.assignedAt).getTime(),
										)
									: await formatEthiopianDateAmharic(Date.now()),
								status: i.status,
								recordId: savedRecord.id,
								assignerId: await getEmployeePositionIdByUsername(
									i.assignerUsername,
								),
								assigneeId: await getEmployeePositionIdByUsername(
									i.assigneeUsername,
								),
								assigneePositionId:
									(await getPositionIdByKey(i.assigneePositionKey, unitKey)) ??
									(await getPositionIdByUsername(i.assigneePositionKey)),
								// 👇 if self-referencing, force null parent
								parentAssignmentId: null,
								comment: i.comment ?? null,
								isRead: false,
								childAssignments: [], // fill recursively
							} as any);

						if (!newInstance.assigneePositionId) {
							console.log(i.assigneePositionKey);
						}

						// Recursively build children
						newInstance.childAssignments = await buildHierarchy(items, i.id);

						return newInstance;
					}),
			);

			return nodes;
		};

		const tree = await buildHierarchy(sanitizedInstances, null);

		await manager.getRepository(IncomingInstance).save(tree);

		return tree;
	}

	private async transformOutgoingInstances(
		manager: EntityManager,
		record: RecordMigrationDto,
		outgoingInstances: OutgoingInstanceMigrationDto[],
		getEmployeePositionIdByUsername: (username?: string) => string,
		savedRecord: Record,
		getUserIdByUsername: (username?: string) => User,
	) {
		const outgoingHistoriesRepo = manager.getRepository(OutgoingHistory);

		const histories: DeepPartial<OutgoingHistory>[] = await Promise.all(
			outgoingInstances
				.filter((oi) => oi.taskStatus !== "In Progress")
				.map(async (oi, idx, arr) => ({
					action:
						idx === arr.length - 1
							? ERecordWorkflowAction.SEND_TO_RO
							: ERecordWorkflowAction.APPROVE,
					createdAt: new Date(oi.dispatchedAt),
					amharicCreatedAt: await formatEthiopianDateAmharic(
						new Date(oi.dispatchedAt).getTime(),
					),
					comment: oi.comment ?? null,
					employeePositionId: getEmployeePositionIdByUsername(oi.dispatchedBy),
					version: 0,
					outgoingInstanceId: savedRecord.outgoingInstances?.[0]?.id,
					positionId:
						getUserIdByUsername(oi.dispatchedBy)?.employee?.[0]
							?.employeePositions?.[0]?.positionId ?? null,
					recordContentId: savedRecord.content?.find((c) => c.isCurrent)?.id,
					recordId: savedRecord.id,
				})),
		);

		if (histories.length > 0) {
			await outgoingHistoriesRepo.insert(histories);
		} else {
			await outgoingHistoriesRepo.insert({
				action: ERecordWorkflowAction.SEND_TO_RO,
				amharicCreatedAt: await formatEthiopianDateAmharic(
					new Date(record.submittedDate).getTime(),
				),
				employeePositionId: getEmployeePositionIdByUsername(record.initiatorId),
				outgoingInstanceId: savedRecord.outgoingInstances?.[0]?.id,
				createdAt: new Date(record.submittedDate ?? record.createdAt),
				positionId:
					getUserIdByUsername(record.initiatorId)?.employee?.[0]
						?.employeePositions?.[0]?.positionId ?? null,
				version: 0,
				recordContentId: savedRecord.content?.find((c) => c.isCurrent)?.id,
				recordId: savedRecord.id,
			});

			return savedRecord;
		}
	}

	private getReceiverEmployeePositions(
		record: RecordMigrationDto,
		getEmployeePositionIdByUsername: (username?: string) => string,
		getPositionIdByKey: (key: string, unitKey: string) => string,
		getPositionIdByUsername: (key?: string) => string,
	) {
		const nonReceivers = [];
		const incomingInstances: DeepPartial<IncomingInstance>[] = [];
		const receiverEmployees = record.content?.[0]?.receiverEmployees
			?.map((re) => {
				if (!getEmployeePositionIdByUsername(re)) {
					nonReceivers.push(re);
				} else {
					// incomingInstances.push({
					// 	amharicCreatedAt: await formatEthiopianDateAmharic(new Date(record.dispatchedDate).getTime()),
					// 	createdAt: new Date(record.dispatchedDate),
					// 	assignerId: getEmployeePositionIdByUsername(record.dispatchedBy),
					// 	assigneeId: getEmployeePositionIdByUsername(re),
					// 	assigneePositionId: getPositionIdByUsername(re)
					// })
				}
				return {
					employeePositionId: getEmployeePositionIdByUsername(re),
				};
			})
			.filter((re) => re.employeePositionId);

		const receiverPositions = record.content?.[0]?.receiverPositions
			?.map((rp) => {
				if (!getPositionIdByKey(rp, record.unitKey)) {
					nonReceivers.push(rp);
				} else {
					// incomingInstances.push({
					// 	amharicCreatedAt: await formatEthiopianDateAmharic(new Date(record.dispatchedDate).getTime()),
					// 	createdAt: new Date(record.dispatchedDate),
					// 	assignerId: getEmployeePositionIdByUsername(record.dispatchedBy),
					// 	assigneePositionId: getPositionIdByUsername(rp)
					// })
				}
				return {
					positionId: getPositionIdByKey(rp, record.unitKey),
				};
			})
			.filter((rp) => rp.positionId);

		const nonSmartOfficeReceivers = [
			...(record.content?.[0]?.nonSmartOfficeReceivers ?? []),
			...nonReceivers,
		];
		return {
			nonSmartOfficeReceivers,
			receiverEmployees,
			receiverPositions,
			incomingInstances,
		};
	}

	private generateCCsPayload(
		record: RecordMigrationDto,
		users: any,
		getEmployeePositionIdByUsername: (username?: string) => string,
		getPositionIdByUsername: (username?: string) => string,
		getPositionIdByKey: (key: string, unitKey: string) => string,
	) {
		const ccsPayload = record.content?.[0]?.ccPosition;
		const ccs: DeepPartial<RecordCC>[] = [
			...(Array.isArray(ccsPayload)
				? ccsPayload.filter((cc) => cc && users.some((u) => u.username === cc))
				: []
			).map((cc) => ({
				employeePositionId: getEmployeePositionIdByUsername(cc),
				positionId: getPositionIdByUsername(cc),
				type: ERecordCC.INTERNAL,
			})),
			...ccsPayload
				.filter((pos) => pos && getPositionIdByKey(pos, record.unitKey))
				.map((pos) => ({
					positionId: getPositionIdByKey(pos, record.unitKey),
					type: ERecordCC.INTERNAL,
				})),
		];

		const nonSmartCCs: string[] = Array.isArray(ccsPayload)
			? ccsPayload.filter(
					(cc) =>
						cc &&
						!users.some((u) => u.username === cc) &&
						!getPositionIdByKey(cc, record.unitKey),
				)
			: [];

		return { nonSmartCCs, ccs };
	}

	private getUtilFunctions(
		users: User[],
		positions: Position[],
		units: Unit[],
	) {
		const getUserIdByUsername = (username?: string) =>
			username
				? (users.find(
						(u) => u.username?.toLowerCase() === username.toLowerCase(),
					) ?? null)
				: null;

		const getPositionIdByKey = (key: string, unitKey: string) => {
			if (!key) return null;
			const position = positions.find(
				(p) =>
					p.key?.toLowerCase() === `${unitKey}/${key}`.toLowerCase() ||
					p.name?.am?.toLowerCase() === key.toLowerCase(),
			);
			return position?.id ?? null;
		};

		const getEmployeePositionIdByUsername = (username?: string) => {
			if (!username) return null;
			const user = users.find(
				(u) => u.username?.toLowerCase() === username.toLowerCase(),
			);
			const positionId =
				user?.employee
					?.find((x) => x?.isCurrent)
					?.employeePositions?.find((x) => x?.isCurrent)?.id ?? null;
			return positionId;
		};

		const getPositionIdByUsername = (username?: string) => {
			if (!username) return null;
			const user = users.find(
				(u) => u.username?.toLowerCase() === username.toLowerCase(),
			);
			return (
				user?.employee
					?.find((x) => x?.isCurrent)
					?.employeePositions?.find((x) => x?.isCurrent)?.positionId ?? null
			);
		};

		const getUnitByKey = (unitKey?: string) => {
			if (!unitKey) return null;
			const unit = units.find(
				(u) => u.key?.toLowerCase() === unitKey.toLowerCase(),
			);
			return unit;
		};
		return {
			getPositionIdByKey,
			getUserIdByUsername,
			getEmployeePositionIdByUsername,
			getUnitByKey,
			getPositionIdByUsername,
		};
	}

	private async getPositionMetadata(manager, unitKey: string) {
		const units: Unit[] = await manager.getRepository(Unit).find({
			select: { id: true, key: true },
		});
		await manager.getRepository(Record).findOne({
			where: { id: IsNull() },
			select: { id: true },
		});

		const unit = units.find((u) => u.key === unitKey);

		if (!unit) throw new BadRequestException("unit_not_found");

		const users = await manager.getRepository(User).find({
			where: {
				employee: { unitId: unit.id },
			},
			relations: { employee: { employeePositions: true } },
			select: { id: true, username: true },
		});

		const positions = await manager.getRepository(Position).find({
			where: { unitId: unit.id },
			select: { id: true, key: true, organizationId: true, name: true },
		});
		return { users, positions, unit, units };
	}

	async validateIncomingInstanceMigration(record: CreateIncomingDto) {
		const unitRepo = this.dataSource.getRepository(Unit);
		const userRepo = this.dataSource.getRepository(User);
		const positionRepo = this.dataSource.getRepository(Position);

		const unit = await unitRepo.findOne({
			where: { key: record.unitKey },
		});
		if (!unit) throw new BadRequestException("unit_not_found");

		const usernames = [
			record.dispatchedBy,
			...(record.incomingInstances?.flatMap((instance) => [
				instance.assigneeUsername,
				instance.assignerUsername,
			]) ?? []),
		].filter(Boolean);

		const uniqueUsernames = Array.from(new Set(usernames));

		const existingUsers = await userRepo.find({
			where: { username: In(uniqueUsernames) },
			select: ["username"],
		});
		const existingUsernames = new Set(existingUsers.map((u) => u.username));

		const rawPositions = [
			...(record.incomingInstances?.flatMap((instance) => [
				instance.assigneePositionKey,
				instance.assigneeUsername,
			]) ?? []),
		].filter(Boolean);

		const uniquePositions = Array.from(new Set(rawPositions));

		const allPositionKeys = [
			...uniquePositions.map((p) => `${record.unitKey}/${p}`),
			...uniqueUsernames.map((u) => `${record.unitKey}/${u}`),
		];

		const uniquePositionKeys = Array.from(new Set(allPositionKeys));

		const existingPositions = await positionRepo.find({
			where: { key: In(uniquePositionKeys) },
			select: ["key"],
		});
		const existingPositionKeys = new Set(existingPositions.map((p) => p.key));

		const instanceAssignees =
			record.incomingInstances
				?.map((i) => i.assigneeUsername)
				.filter(Boolean) ?? [];

		const missingByInstances = Array.from(
			new Set(
				instanceAssignees.filter((username) => {
					const positionKey = `${record.unitKey}/${username}`;
					return (
						!existingUsernames.has(username) &&
						!existingPositionKeys.has(positionKey)
					);
				}),
			),
		);

		const missingUsernames = Array.from(
			new Set(
				uniqueUsernames.filter((username) => {
					const positionKey = `${record.unitKey}/${username}`;
					return (
						!existingUsernames.has(username) &&
						!existingPositionKeys.has(positionKey) &&
						!missingByInstances.includes(username)
					);
				}),
			),
		);

		const missingPositions = Array.from(
			new Set(
				uniquePositions.filter((position) => {
					const positionKey = `${record.unitKey}/${position}`;
					const username = position;
					return (
						!existingPositionKeys.has(positionKey) &&
						!existingUsernames.has(username) &&
						!missingByInstances.includes(username)
					);
				}),
			),
		);

		if (
			missingUsernames.length ||
			missingPositions.length ||
			missingByInstances.length
		) {
			throw new BadRequestException({
				message: "validation_error",
				details: {
					unit,
					missingUsernames,
					missingPositions,
					missingByInstances,
				},
			});
		}
	}

	async migrateIamOrganization(dto: MigrateIamOrganizationDto) {
		const devConn = `host=${dto.devDb.host} port=${dto.devDb.port} dbname=${dto.devDb.dbname} user=${dto.devDb.user} password=${dto.devDb.password}`;
		const orgId = dto.organizationId;
		return this.dataSource.transaction(async (manager) => {
			// await manager.query(
			// 	"CREATE EXTENSION IF NOT EXISTS dblink WITH SCHEMA public;",
			// );
			const fetch = (table: string, where: string) =>
				this.fetchFromDev(manager, devConn, table, where);
			const insert = (table: string, rows: any[], nullCols?: string[]) =>
				this.insertInto(manager, table, rows, nullCols);
			const sqlIds = (rows: any[]) => rows.map((r) => `'${r.id}'`).join(",");

			// ── Organization ──────────────────────────────────────────
			const orgs = await fetch("iam.organizations", `WHERE id = '${orgId}'`);
			Logger.log(`Fetched ${orgs.length} organization(s) from dev DB`);
			Logger.log("orgs", orgs);
			const orgTypeId = orgs[0]?.organization_type_id;
			Logger.log("orgTypeId", orgTypeId);

			if (orgTypeId) {
				const [orgType] = await fetch(
					"iam.organization_types",
					`WHERE id = '${orgTypeId}'`,
				);

				if (!orgType?.key) {
					throw new BadRequestException("organization_type_not_found_in_dev");
				}

				const [currentOrgType] = await manager.query(
					"SELECT id FROM iam.organization_types WHERE key = $1 LIMIT 1",
					[orgType.key],
				);

				Logger.log("currentOrgType", currentOrgType);

				if (!currentOrgType?.id) {
					throw new BadRequestException("organization_type_not_found");
				}

				orgs[0].organization_type_id = currentOrgType.id;
			}

			await insert("iam.organizations", orgs);

			// ── Users + credentials ───────────────────────────────────
			const users = await fetch(
				"iam.users",
				`WHERE id IN (SELECT DISTINCT user_id FROM iam.employees WHERE organization_id = '${orgId}')`,
			);

			Logger.log("users", users);
			await insert("iam.users", users);

			if (users.length) {
				const byUser = `WHERE user_id IN (${sqlIds(users)})`;
				Logger.log("byUser", byUser);
				await insert(
					"iam.user_verifications",
					await fetch("iam.user_verifications", byUser),
				);
				await insert(
					"iam.user_credentials",
					await fetch("iam.user_credentials", byUser),
				);
				await insert(
					"iam.account_configurations",
					await fetch("iam.account_configurations", byUser),
				);
			}

			// ── Units + configs ───────────────────────────────────────
			const units = await fetch(
				"iam.units",
				`WHERE organization_id = '${orgId}'`,
			);
			Logger.log(`Fetched ${units.length} unit(s) from dev DB`);
			await insert("iam.units", units);

			if (units.length) {
				await insert(
					"iam.unit_configurations",
					await fetch(
						"iam.unit_configurations",
						`WHERE unit_id IN (${sqlIds(units)})`,
					),
				);
			}

			// ── Positions (hierarchical: parents inserted before children) ──
			Logger.log(`Fetching positions for organization ${orgId} from dev DB`);
			const positions = await fetch(
				"iam.positions",
				`WHERE organization_id = '${orgId}'`,
			);
			Logger.log(`Fetched ${positions.length} position(s) from dev DB`);

			const positionTypeIds = Array.from(
				new Set(
					positions
						.map((position) => position.position_type_id)
						.filter((positionTypeId): positionTypeId is string =>
							Boolean(positionTypeId),
						),
				),
			);
			Logger.log(`Found ${positionTypeIds.length} unique position type IDs`);

			if (positionTypeIds.length) {
				const devPositionTypes = await fetch(
					"iam.position_types",
					`WHERE id IN (${positionTypeIds.map((id) => `'${id}'`).join(",")})`,
				);
				Logger.log(
					`Fetched ${devPositionTypes.length} position type(s) from dev DB`,
				);
				const currentPositionTypes = devPositionTypes.length
					? await manager.query(
							"SELECT id, key FROM iam.position_types WHERE key = ANY($1::text[])",
							[devPositionTypes.map((positionType) => positionType.key)],
						)
					: [];
				Logger.log(
					`Found ${currentPositionTypes.length} matching position type(s) in current DB`,
				);
				const currentPositionTypeIdByKey = new Map(
					currentPositionTypes.map((positionType: any) => [
						positionType.key,
						positionType.id,
					]),
				);
				const positionTypeIdByDevId = new Map(
					devPositionTypes.map((positionType) => [
						positionType.id,
						currentPositionTypeIdByKey.get(positionType.key),
					]),
				);

				for (const position of positions) {
					if (!position.position_type_id) continue;

					position.position_type_id =
						positionTypeIdByDevId.get(position.position_type_id) ?? null;
				}
			}

			const sortedPositions = this.sortByParent(
				positions,
				"id",
				"parent_position_id",
			);
			await insert("iam.positions", sortedPositions, [
				"parent_position_id",
				"project_id",
			]);
			await this.restoreParentFk(
				manager,
				"iam.positions",
				"id",
				"parent_position_id",
				sortedPositions,
			);

			// ── Employees ─────────────────────────────────────────────
			const employees = await fetch(
				"iam.employees",
				`WHERE organization_id = '${orgId}'`,
			);
			await insert("iam.employees", employees);

			Logger.log(`Fetched ${employees.length} employee(s) from dev DB`);

			let stamps: any[] = [];
			let signatures: any[] = [];
			let headers: any[] = [];
			let footers: any[] = [];
			let seals: any[] = [];
			let empPositions: any[] = [];

			if (units.length) {
				const byUnit = `WHERE unit_id IN (${sqlIds(units)})`;

				// ── Employee positions (hierarchical via delegator_id) ──
				empPositions = await fetch("iam.employee_positions", byUnit);
				Logger.log(
					`Fetched ${empPositions.length} employee position(s) from dev DB`,
				);
				const sortedEmpPositions = this.sortByParent(
					empPositions,
					"id",
					"delegator_id",
				);
				await insert("iam.employee_positions", sortedEmpPositions, [
					"delegator_id",
					"delegation_letter_id",
				]);
				await this.restoreParentFk(
					manager,
					"iam.employee_positions",
					"id",
					"delegator_id",
					sortedEmpPositions,
				);

				// ── Stamps & signatures ────────────────────────────────
				if (empPositions.length) {
					stamps = await fetch(
						"iam.employee_stamps",
						`WHERE employee_position_id IN (${sqlIds(empPositions)})`,
					);
					Logger.log(`Fetched ${stamps.length} stamp(s) from dev DB`);
					await insert("iam.employee_stamps", stamps);
				}
				if (employees.length) {
					signatures = await fetch(
						"iam.employee_signatures",
						`WHERE employee_id IN (${sqlIds(employees)})`,
					);
					Logger.log(`Fetched ${signatures.length} signature(s) from dev DB`);
					await insert("iam.employee_signatures", signatures);
				}

				// ── Unit assets ───────────────────────────────────────
				headers = await fetch("iam.headers", byUnit);
				Logger.log(`Fetched ${headers.length} header(s) from dev DB`);
				await insert("iam.headers", headers);
				footers = await fetch("iam.footers", byUnit);
				Logger.log(`Fetched ${footers.length} footer(s) from dev DB`);
				await insert("iam.footers", footers);
				seals = await fetch("iam.seals", byUnit);
				Logger.log(`Fetched ${seals.length} seal(s) from dev DB`);
				await insert("iam.seals", seals);
			}

			// ── MinIO files ───────────────────────────────────────────
			const fileInfos: MinioFileOptions[] = [
				...headers,
				...footers,
				...seals,
				...stamps,
				...signatures,
			]
				.map((r) => (r.fileInfo ?? r.file_info) as MinioFileOptions)
				.filter(Boolean);
			Logger.log(`Found ${fileInfos.length} file(s) to migrate`);
			if (fileInfos.length) await this.migrateFiles(fileInfos, dto.devMinio);

			return {
				organizations: orgs.length,
				users: users.length,
				units: units.length,
				positions: positions.length,
				employees: employees.length,
				employeePositions: empPositions.length,
				stamps: stamps.length,
				signatures: signatures.length,
				headers: headers.length,
				footers: footers.length,
				seals: seals.length,
				files: fileInfos.length,
			};
		});
	}

	private async fetchFromDev(
		manager: EntityManager,
		conn: string,
		table: string,
		where: string,
	): Promise<any[]> {
		const result = await manager.query(
			"SELECT (t.data)::jsonb AS row_data FROM public.dblink($1::text, $2::text) AS t(data text)",
			[conn, `SELECT row_to_json(t)::text FROM ${table} t ${where}`],
		);
		Logger.log(
			`Fetched ${result.length} rows from ${table} with condition: ${where}`,
		);
		return result.map((r: any) => r.row_data);
	}

	private async insertInto(
		manager: EntityManager,
		table: string,
		rows: any[],
		nullCols: string[] = [],
	) {
		if (!rows.length) return;
		const data = nullCols.length
			? rows.map((r) => {
					const c = { ...r };
					for (const k of nullCols) c[k] = null;
					return c;
				})
			: rows;
		Logger.log(`Inserting ${data.length} rows into ${table}`);
		await manager.query(
			`INSERT INTO ${table} SELECT * FROM jsonb_populate_recordset(null::${table}, $1::jsonb) ON CONFLICT (id) DO NOTHING`,
			[JSON.stringify(data)],
		);
	}

	private async restoreParentFk(
		manager: EntityManager,
		table: string,
		pkCol: string,
		fkCol: string,
		rows: any[],
	) {
		const migratedIds = new Set(rows.map((r) => r[pkCol]));
		for (const row of rows) {
			if (row[fkCol] && migratedIds.has(row[fkCol])) {
				await manager.query(
					`UPDATE ${table} SET ${fkCol} = $1 WHERE ${pkCol} = $2`,
					[row[fkCol], row[pkCol]],
				);
			}
		}
	}

	private sortByParent(rows: any[], idKey: string, parentKey: string): any[] {
		const map = new Map(rows.map((r) => [r[idKey], r]));
		const visited = new Set<string>();
		const sorted: any[] = [];

		const visit = (id: string) => {
			if (visited.has(id)) return;
			visited.add(id);
			const row = map.get(id);
			const parentId = row?.[parentKey];
			if (parentId && map.has(parentId)) visit(parentId);
			if (row) sorted.push(row);
		};

		for (const row of rows) visit(row[idKey]);
		return sorted;
	}

	async migrateIamOrganizationFiles(dto: MigrateOrganizationFilesDto) {
		const q = (sql: string) => this.dataSource.query(sql, [dto.unitId]);

		const [headers, footers, seals, stamps, signatures] = await Promise.all([
			q(`SELECT "fileInfo" FROM iam.headers WHERE unit_id = $1`),
			q(`SELECT "fileInfo" FROM iam.footers WHERE unit_id = $1`),
			q(`SELECT "fileInfo" FROM iam.seals WHERE unit_id = $1`),
			q(
				`SELECT "fileInfo" FROM iam.employee_stamps WHERE employee_position_id IN (SELECT id FROM iam.employee_positions WHERE unit_id = $1)`,
			),
			q(
				`SELECT "fileInfo" FROM iam.employee_signatures WHERE employee_id IN (SELECT id FROM iam.employees WHERE unit_id = $1)`,
			),
		]);

		const fileInfos = this.dedupeFileInfos(
			[...headers, ...footers, ...seals, ...stamps, ...signatures].map(
				(r) => r.fileInfo,
			),
		);

		if (fileInfos.length) await this.migrateFiles(fileInfos, dto.devMinio);

		return {
			headers: headers.length,
			footers: footers.length,
			seals: seals.length,
			stamps: stamps.length,
			signatures: signatures.length,
			files: fileInfos.length,
		};
	}

	async migrateRecordOrganizationFiles(dto: MigrateOrganizationFilesDto) {
		const q = (sql: string) => this.dataSource.query(sql, [dto.unitId]);

		const [records, attachments] = await Promise.all([
			q(`SELECT "fileInfo" FROM record.records WHERE unit_id = $1`),
			q(
				`SELECT "fileInfo", "sealedFileInfo" FROM record.record_attachments
				WHERE record_content_id IN (
					SELECT rc.id FROM record.record_contents rc
					JOIN record.records r ON r.id = rc.record_id
					WHERE r.unit_id = $1
				)`,
			),
		]);

		const fileInfos = this.dedupeFileInfos([
			...records.map((r) => r.fileInfo),
			...attachments.map((r) => r.fileInfo),
			...attachments.map((r) => r.sealedFileInfo),
		]);

		Logger.log(
			`Found ${fileInfos.length} file(s) to migrate for unit ${dto.unitId}`,
		);
		Logger.log("File infos:", fileInfos);

		if (fileInfos.length) await this.migrateFiles(fileInfos, dto.devMinio);

		return {
			records: records.length,
			attachments: attachments.length,
			files: fileInfos.length,
		};
	}

	private dedupeFileInfos(fileInfos: MinioFileOptions[]): MinioFileOptions[] {
		const byName = new Map<string, MinioFileOptions>();
		for (const fileInfo of fileInfos) {
			if (fileInfo?.fileName) byName.set(fileInfo.fileName, fileInfo);
		}
		return [...byName.values()];
	}

	private async migrateFiles(
		fileInfos: MinioFileOptions[],
		devMinio: DevMinioConfig,
	) {
		const devClient = new MinioClient({
			endPoint: devMinio.endPoint,
			port: devMinio.port,
			useSSL: devMinio.useSSL,
			accessKey: devMinio.accessKey,
			secretKey: devMinio.secretKey,
		});

		Logger.log(devClient);

		for (const fileInfo of fileInfos) {
			try {
				const stream = await devClient.getObject(
					devMinio.bucketName,
					fileInfo.fileName,
				);
				Logger.log(
					`Migrating file ${fileInfo.fileName} from dev MinIO to current MinIO`,
				);
				Logger.log(`fileInfo size: ${fileInfo.size} `);
				Logger.log(fileInfo);
				await this.fileUploadService.uploadFromStream(
					fileInfo.fileName,
					stream,
				);
			} catch (err) {
				console.error(`Failed to migrate file ${fileInfo.fileName}:`, err);
			}
		}
	}

	async migrateOrgRecords(dto: MigrateIamOrganizationDto) {
		const devDb = dto.devDb;
		const orgId = dto.organizationId;

		const dbConn = `host=${devDb.host} port=${devDb.port} dbname=${devDb.dbname} user=${devDb.user} password=${devDb.password}`;

		return this.dataSource.transaction(async (manager) => {
			const fetch = (table: string, where: string) =>
				this.fetchFromDev(manager, dbConn, table, where);
			const insert = (table: string, rows: any[], nullCols?: string[]) =>
				this.insertInto(manager, table, rows, nullCols);
			const sqlIds = (rows: any[]) => rows.map((r) => `'${r.id}'`).join(",");

			// ── Seed/global tables (likely seeded in prod; insert defensively) ──
			// await insert(
			// 	"record.resource_type",
			// 	await fetch("record.resource_type", ""),
			// );
			// await insert("record.template", await fetch("record.template", ""));
			// await insert(
			// 	"record.template_setting",
			// 	await fetch("record.template_setting", ""),
			// );

			// ── Derive unit IDs ────────────────────────────────────────────────
			const units = await fetch(
				"iam.units",
				`WHERE organization_id = '${orgId}'`,
			);
			if (!units.length) return { units: 0, records: 0 };
			const byUnit = `WHERE unit_id IN (${sqlIds(units)})`;

			// ── Unit config ────────────────────────────────────────────────────
			const tags = await fetch("record.record_tags", byUnit);
			await insert("record.record_tags", tags);
			await insert(
				"record.record_templates",
				await fetch("record.record_templates", byUnit),
			);
			await insert(
				"record.record_prefixes",
				await fetch("record.record_prefixes", byUnit),
			);
			await insert(
				"record.record_suffixes",
				await fetch("record.record_suffixes", byUnit),
			);
			await insert(
				"record.record_sequences",
				await fetch("record.record_sequences", byUnit),
			);
			await insert(
				"record.record_common_remarks",
				await fetch("record.record_common_remarks", byUnit),
			);
			await insert(
				"record.allowed_record_receivers",
				await fetch("record.allowed_record_receivers", byUnit),
			);
			const resources = await fetch("record.resource", byUnit);
			await insert("record.resource", resources);
			await insert(
				"record.template_setting_value",
				await fetch("record.template_setting_value", byUnit),
			);

			// ── Records ────────────────────────────────────────────────────────
			const records = await fetch(
				"record.records",
				`WHERE unit_id IN (${sqlIds(units)})`,
			);
			await insert("record.records", records, [
				"in_reply_to_incoming_instance_id",
			]);
			if (!records.length) return { units: units.length, records: 0 };
			const byRecord = `WHERE record_id IN (${sqlIds(records)})`;

			// ── Record children ────────────────────────────────────────────────
			await insert(
				"record.record_collaborators",
				await fetch("record.record_collaborators", byRecord),
			);
			await insert(
				"record.record_viewers",
				await fetch("record.record_viewers", byRecord),
			);
			await insert(
				"record.record_receiver_units",
				await fetch("record.record_receiver_units", byRecord),
			);
			const contents = await fetch("record.record_contents", byRecord);
			await insert("record.record_contents", contents);

			// ── Content children ───────────────────────────────────────────────
			let attachments: any[] = [];
			if (contents.length) {
				const byContent = `WHERE record_content_id IN (${sqlIds(contents)})`;
				attachments = await fetch("record.record_attachments", byContent);
				await insert("record.record_attachments", attachments);
				await insert(
					"record.record_ccs",
					await fetch("record.record_ccs", byContent),
				);
				await insert(
					"record.record_non_smart_receivers",
					await fetch("record.record_non_smart_receivers", byContent),
				);
				await insert(
					"record.record_receiver_employees",
					await fetch("record.record_receiver_employees", byContent),
				);
				await insert(
					"record.record_receiver_positions",
					await fetch("record.record_receiver_positions", byContent),
				);
				await insert(
					"record.record_record_tags",
					await fetch("record.record_record_tags", byContent),
				);
				await insert(
					"record.record_stamps",
					await fetch("record.record_stamps", byContent),
				);
				await insert(
					"record.record_replies",
					await fetch("record.record_replies", byContent),
				);
				await insert(
					"record.record_collaborator_comments",
					await fetch("record.record_collaborator_comments", byContent),
				);
				await insert(
					"record.record_signatures",
					await fetch("record.record_signatures", byContent),
				);
			}

			// ── Workflow ───────────────────────────────────────────────────────
			await insert(
				"record.outgoing_instance",
				await fetch("record.outgoing_instance", byRecord),
			);
			const incoming = await fetch("record.incoming_instances", byRecord);
			const sortedIncoming = this.sortByParent(
				incoming,
				"id",
				"parent_assignment_id",
			);
			await insert("record.incoming_instances", sortedIncoming, [
				"parent_assignment_id",
			]);
			await this.restoreParentFk(
				manager,
				"record.incoming_instances",
				"id",
				"parent_assignment_id",
				sortedIncoming,
			);
			if (incoming.length) {
				await insert(
					"record.incoming_instance_comments",
					await fetch(
						"record.incoming_instance_comments",
						`WHERE incoming_instance_id IN (${sqlIds(incoming)})`,
					),
				);
			}
			await insert(
				"record.outgoing_history",
				await fetch("record.outgoing_history", byRecord),
			);
			await insert(
				"record.record_box",
				await fetch("record.record_box", byRecord),
			);

			// ── Back-fill records → incoming_instances circular FK ─────────────
			const incomingIdSet = new Set(incoming.map((r) => r.id));
			for (const rec of records) {
				if (
					rec.in_reply_to_incoming_instance_id &&
					incomingIdSet.has(rec.in_reply_to_incoming_instance_id)
				) {
					await manager.query(
						"UPDATE record.records SET in_reply_to_incoming_instance_id = $1 WHERE id = $2",
						[rec.in_reply_to_incoming_instance_id, rec.id],
					);
				}
			}

			// ── MinIO files (letter body + attachments) ────────────────────────
			const fileInfos: MinioFileOptions[] = [...contents, ...attachments]
				.map((r) => (r.fileInfo ?? r.file_info) as MinioFileOptions)
				.filter(Boolean);
			if (fileInfos.length) await this.migrateFiles(fileInfos, dto.devMinio);

			return {
				units: units.length,
				records: records.length,
				contents: contents.length,
				attachments: attachments.length,
				incomingInstances: incoming.length,
				files: fileInfos.length,
			};
		});
	}

	async migrateIncomingInstances(instance: CreateIncomingDto, log = true) {
		try {
			return await this.dataSource.transaction(async (manager) => {
				await this.validateIncomingInstanceMigration(instance);
				const { users, positions, unit, units } =
					await this.getPositionMetadata(manager, instance.unitKey);

				const savedRecord = await manager.getRepository(Record).save({
					referenceNumber: instance.referenceNumber,
					fileInfo: instance.fileInfo,
					letterNumber: instance.letterNumber,
					isMigrated: true,
					migratedAt: new Date(),
					metadata: {
						...instance.metadata,
						uploadedBy:
							users.find(
								(u) =>
									u.username ===
									(instance.metadata?.uploadedBy?.am ??
										instance.metadata?.uploadedBy?.en),
							) ?? instance.metadata?.uploadedBy,
					},
					createdAt: instance.createdAt
						? new Date(instance.createdAt)
						: new Date(),
					updatedAt: instance.createdAt
						? new Date(instance.createdAt)
						: new Date(),
					amharicCreatedAt: instance.createdAt
						? await formatEthiopianDateAmharic(
								new Date(instance.createdAt).getTime(),
							)
						: null,
					recordBoxes: [
						{
							amharicCreatedAt: instance.createdAt
								? await formatEthiopianDateAmharic(
										new Date(instance.createdAt).getTime(),
									)
								: await formatEthiopianDateAmharic(Date.now()),
							createdAt: instance.createdAt
								? new Date(instance.createdAt)
								: new Date(),
							unitId: unit.id,
							recordTypeKey: ERecordType.NON_SMART_USER,
						},
					],
					content: [
						{
							isCurrent: true,
							version: 1,
							subject: instance.subject,
							body: instance.body,
							createdAt: instance.createdAt
								? new Date(instance.createdAt)
								: new Date(),
							amharicCreatedAt: instance.createdAt
								? await formatEthiopianDateAmharic(
										new Date(instance.createdAt).getTime(),
									)
								: await formatEthiopianDateAmharic(Date.now()),
							recordAttachments: instance.attachments?.map((attachment) => ({
								fileInfo: attachment,
								uploadedSuccessfully: true,
								isCurrent: true,
							})),
						},
					],
					amharicDispatchedDate: instance.dispatchedDate
						? await formatEthiopianDateAmharic(
								new Date(instance.dispatchedDate).getTime(),
							)
						: null,
					dispatchedDate: instance.dispatchedDate
						? new Date(instance.dispatchedDate)
						: null,

					initiationType: ERecordInitiation.SELF,
					unitId: unit.id,
					sharepointId: instance.id,
					statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
					recordTypeKey: ERecordType.NON_SMART_USER,
				} as any);

				const {
					getPositionIdByKey,
					getUserIdByUsername,
					getEmployeePositionIdByUsername,
					getPositionIdByUsername,
				} = this.getUtilFunctions(users, positions, units);

				await this.buildIncomingInstanceHierarchyIncoming(
					getEmployeePositionIdByUsername,
					getPositionIdByUsername,
					getPositionIdByKey,
					instance,
					savedRecord,
					manager,
					instance.unitKey,
				);
				await this.updateFailedMigrationStatus(manager, instance.id);
			});
		} catch (error: any) {
			if (log)
				await this.dataSource.getRepository(FailedMigration).insert({
					endpoint: "migrate-incoming-instances",
					sharePointeRecordId: instance.id,
					unitKey: instance.unitKey,
					payload: instance as any,
					exception: error,
				});
			throw error;
		}
	}
}
