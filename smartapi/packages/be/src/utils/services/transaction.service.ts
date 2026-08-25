import { Injectable } from "@nestjs/common";
import { DataSource, type EntityManager, type QueryRunner } from "typeorm";

type TAfterCommitCallback = () => void | Promise<void>;

const AFTER_COMMIT_CALLBACKS_KEY = "__afterCommitCallbacks";

@Injectable()
export class TransactionService {
	constructor(private readonly dataSource: DataSource) {}

	async startTransaction() {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();
		return queryRunner;
	}

	async commitTransaction(queryRunner: QueryRunner) {
		await queryRunner.commitTransaction();
		await this.runAfterCommitCallbacks(queryRunner);
		await queryRunner.release();
	}

	async rollbackTransaction(queryRunner: QueryRunner) {
		await queryRunner.rollbackTransaction();
		this.clearAfterCommitCallbacks(queryRunner);
		await queryRunner.release();
	}

	/** Schedule work only after the current transaction successfully commits. */
	deferUntilCommit(
		manager: EntityManager,
		callback: TAfterCommitCallback,
	): void {
		const queryRunner = manager.queryRunner;
		if (!queryRunner?.isTransactionActive) {
			void Promise.resolve(callback());
			return;
		}

		const data = queryRunner.data as Record<string, unknown>;
		const callbacks = (data[AFTER_COMMIT_CALLBACKS_KEY] ??
			[]) as TAfterCommitCallback[];
		callbacks.push(callback);
		data[AFTER_COMMIT_CALLBACKS_KEY] = callbacks;
	}

	async executeInTransaction<T>(
		callback: (queryRunner: QueryRunner) => Promise<T>,
	) {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			const result = await callback(queryRunner);
			await queryRunner.commitTransaction();
			await this.runAfterCommitCallbacks(queryRunner);
			return result;
		} catch (error) {
			await queryRunner.rollbackTransaction();
			this.clearAfterCommitCallbacks(queryRunner);
			throw error;
		} finally {
			await queryRunner.release();
		}
	}

	private async runAfterCommitCallbacks(
		queryRunner: QueryRunner,
	): Promise<void> {
		const data = queryRunner.data as Record<string, unknown>;
		const callbacks = (data[AFTER_COMMIT_CALLBACKS_KEY] ??
			[]) as TAfterCommitCallback[];
		delete data[AFTER_COMMIT_CALLBACKS_KEY];
		for (const callback of callbacks) {
			await callback();
		}
	}

	private clearAfterCommitCallbacks(queryRunner: QueryRunner): void {
		delete (queryRunner.data as Record<string, unknown>)[
			AFTER_COMMIT_CALLBACKS_KEY
		];
	}
}
