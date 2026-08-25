import { User } from "@/so/entities/iam/user/user.entity";
import { BadRequestException } from "@nestjs/common";
import type { DataSource, Repository } from "typeorm";
import { IamSyncService } from "./iam-sync.service";

/** Stands in for the local User repository: serves `find`, records `upsert`. */
const fakeRepository = (localUsers: Partial<User>[]) => {
	const batches: Partial<User>[][] = [];
	return {
		batches,
		repository: {
			find: async () => localUsers,
			upsert: async (rows: Partial<User>[]) => {
				batches.push(rows);
			},
		} as unknown as Repository<User>,
	};
};

const upsertUsers = (
	service: IamSyncService,
	repository: Repository<User>,
	sourceUsers: Partial<User>[],
) => service["upsertUsers"](repository, sourceUsers as User[]);

describe("IamSyncService.upsertUsers", () => {
	let service: IamSyncService;

	beforeEach(() => {
		service = new IamSyncService({} as DataSource);
	});

	it("rewrites a source id onto the local row it matches by email", async () => {
		const { repository, batches } = fakeRepository([
			{ id: "local-1", username: "other", email: "shared@example.com" },
		]);

		const idMap = await upsertUsers(service, repository, [
			{ id: "source-1", username: "someone", email: "shared@example.com" },
		]);

		expect(idMap.get("source-1")).toBe("local-1");
		expect(batches[0][0].id).toBe("local-1");
	});

	it("keeps the source id when nothing matches locally", async () => {
		const { repository, batches } = fakeRepository([
			{ id: "local-1", username: "other", email: "other@example.com" },
		]);

		const idMap = await upsertUsers(service, repository, [
			{ id: "source-1", username: "someone", email: "new@example.com" },
		]);

		expect(idMap.get("source-1")).toBe("source-1");
		expect(batches[0][0].id).toBe("source-1");
	});

	it("rejects a source user matching two different local users", async () => {
		const { repository } = fakeRepository([
			{ id: "local-1", username: "someone", email: "a@example.com" },
			{ id: "local-2", username: "other", email: "b@example.com" },
		]);

		await expect(
			upsertUsers(service, repository, [
				{ id: "source-1", username: "someone", email: "b@example.com" },
			]),
		).rejects.toThrow(BadRequestException);
	});

	it("rejects two source users collapsing onto one local user", async () => {
		const { repository } = fakeRepository([
			{
				id: "local-1",
				username: "someone",
				email: "a@example.com",
				phoneNumber: "+251900000000",
			},
		]);

		await expect(
			upsertUsers(service, repository, [
				{ id: "source-1", username: "x", email: "a@example.com" },
				{ id: "source-2", username: "y", phoneNumber: "+251900000000" },
			]),
		).rejects.toThrow(BadRequestException);
	});

	it("ignores blank identifiers instead of matching them together", async () => {
		const { repository } = fakeRepository([
			{ id: "local-1", username: "someone", email: null, phoneNumber: null },
		]);

		const idMap = await upsertUsers(service, repository, [
			{ id: "source-1", username: "a", email: null, phoneNumber: null },
			{ id: "source-2", username: "b", email: null, phoneNumber: null },
		]);

		expect(idMap.get("source-1")).toBe("source-1");
		expect(idMap.get("source-2")).toBe("source-2");
	});

	it("splits writes so a large sync stays under the bind-parameter cap", async () => {
		const { repository, batches } = fakeRepository([]);
		const sourceUsers = Array.from({ length: 1200 }, (_, index) => ({
			id: `source-${index}`,
			username: `user-${index}`,
		}));

		await upsertUsers(service, repository, sourceUsers);

		expect(batches.map((batch) => batch.length)).toEqual([500, 500, 200]);
	});
});
