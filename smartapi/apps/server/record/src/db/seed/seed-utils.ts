import { EntityManager } from "typeorm";

/** Postgres unique_violation (and TypeORM-wrapped driverError). */
export function isPgUniqueViolation(err: unknown): boolean {
	const e = err as {
		code?: string;
		driverError?: { code?: string };
	};
	return e?.code === "23505" || e?.driverError?.code === "23505";
}

/**
 * Run work under a SAVEPOINT so a 23505 (or any error we handle) does not
 * abort the outer seeder transaction.
 */
export async function withSavepoint<T>(
	em: EntityManager,
	name: string,
	fn: () => Promise<T>,
	onUnique?: (err: unknown) => Promise<T | void> | T | void,
): Promise<T | undefined> {
	const sp = `sp_${name.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 48)}`;
	await em.query(`SAVEPOINT ${sp}`);
	try {
		const result = await fn();
		await em.query(`RELEASE SAVEPOINT ${sp}`);
		return result;
	} catch (err) {
		await em.query(`ROLLBACK TO SAVEPOINT ${sp}`);
		if (isPgUniqueViolation(err) && onUnique) {
			return (await onUnique(err)) as T | undefined;
		}
		if (isPgUniqueViolation(err)) {
			console.warn(
				`[seeder] ${name}: duplicate key ignored (${(err as Error).message})`,
			);
			return undefined;
		}
		throw err;
	}
}
