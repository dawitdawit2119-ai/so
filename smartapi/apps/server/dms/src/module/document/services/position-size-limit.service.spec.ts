import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DmsErrors } from "src/util/dms-errors";
import { PositionSizeLimitDto } from "../dtos/size-limit.dto";
import { PositionSizeLimitRepository } from "../repositories/position-size-limit.repository";
import { PositionSizeLimitService } from "./position-size-limit.service";

const mockRepo = {
	getUnitSizeLimitIdByPositionId: jest.fn(),
	create: jest.fn(),
	findAll: jest.fn(),
	findOne: jest.fn(),
	update: jest.fn(),
	delete: jest.fn(),
	getModelName: jest.fn().mockReturnValue("PositionSizeLimit"),
};

const mockUser = { id: "user-1" } as TCurrentUser;

describe("PositionSizeLimitService", () => {
	let service: PositionSizeLimitService;

	beforeEach(async () => {
		jest.clearAllMocks();

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PositionSizeLimitService,
				{ provide: PositionSizeLimitRepository, useValue: mockRepo },
				{ provide: "AUDIT_SERVICE", useValue: { emit: jest.fn() } },
			],
		}).compile();

		service = module.get<PositionSizeLimitService>(PositionSizeLimitService);
	});

	describe("create", () => {
		it("throws BadRequestException with UNIT_STORAGE_LIMIT_NOT_FOUND when no unit limit found", async () => {
			mockRepo.getUnitSizeLimitIdByPositionId.mockResolvedValue(null);

			await expect(
				service.create(
					{
						positionId: "pos-1",
						storageLimitBytes: 100,
					} as PositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{
						positionId: "pos-1",
						storageLimitBytes: 100,
					} as PositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.UNIT_STORAGE_LIMIT_NOT_FOUND);
		});

		it("throws BadRequestException with UNIT_STORAGE_LIMIT_EXCEEDED when allocation exceeds unit capacity", async () => {
			mockRepo.getUnitSizeLimitIdByPositionId.mockResolvedValue({
				id: "unit-limit-1",
				storageLimitBytes: 500,
				storageUsedBytes: 450,
			});

			await expect(
				service.create(
					{
						positionId: "pos-1",
						storageLimitBytes: 100,
					} as PositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{
						positionId: "pos-1",
						storageLimitBytes: 100,
					} as PositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.UNIT_STORAGE_LIMIT_EXCEEDED);
		});

		it("creates position limit when allocation is within unit capacity", async () => {
			mockRepo.getUnitSizeLimitIdByPositionId.mockResolvedValue({
				id: "unit-limit-1",
				storageLimitBytes: 1000,
				storageUsedBytes: 200,
			});
			mockRepo.create.mockResolvedValue({ id: "new-pos-limit" });

			await expect(
				service.create(
					{
						positionId: "pos-1",
						storageLimitBytes: 300,
					} as PositionSizeLimitDto,
					mockUser,
				),
			).resolves.not.toThrow();

			expect(mockRepo.create).toHaveBeenCalled();
		});
	});
});
