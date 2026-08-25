import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DmsErrors } from "src/util/dms-errors";
import { UnitSizeLimitDto } from "../dtos/size-limit.dto";
import { UnitSizeLimitRepository } from "../repositories/unit-size-limit.repository";
import { UnitSizeLimitService } from "./unit-size-limit.service";

const mockRepo = {
	getOrganizationSizeLimitIdByUnitId: jest.fn(),
	create: jest.fn(),
	findAll: jest.fn(),
	findOne: jest.fn(),
	update: jest.fn(),
	delete: jest.fn(),
	getModelName: jest.fn().mockReturnValue("UnitSizeLimit"),
};

const mockUser = { id: "user-1", employee: {} } as TCurrentUser;

describe("UnitSizeLimitService", () => {
	let service: UnitSizeLimitService;

	beforeEach(async () => {
		jest.clearAllMocks();

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UnitSizeLimitService,
				{ provide: UnitSizeLimitRepository, useValue: mockRepo },
				{ provide: "AUDIT_SERVICE", useValue: { emit: jest.fn() } },
			],
		}).compile();

		service = module.get<UnitSizeLimitService>(UnitSizeLimitService);
	});

	describe("create", () => {
		it("throws BadRequestException with ORG_STORAGE_LIMIT_NOT_FOUND when no org limit exists", async () => {
			mockRepo.getOrganizationSizeLimitIdByUnitId.mockResolvedValue(null);

			await expect(
				service.create(
					{ unitId: "unit-1", storageLimitBytes: 100 } as UnitSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{ unitId: "unit-1", storageLimitBytes: 100 } as UnitSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.ORG_STORAGE_LIMIT_NOT_FOUND);
		});

		it("throws BadRequestException with ORG_STORAGE_LIMIT_EXCEEDED when allocation exceeds capacity", async () => {
			mockRepo.getOrganizationSizeLimitIdByUnitId.mockResolvedValue({
				id: "org-limit-1",
				storageLimitBytes: 1000,
				storageUsedBytes: 900,
			});

			await expect(
				service.create(
					{ unitId: "unit-1", storageLimitBytes: 200 } as UnitSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{ unitId: "unit-1", storageLimitBytes: 200 } as UnitSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.ORG_STORAGE_LIMIT_EXCEEDED);
		});

		it("calls super.create when allocation is within capacity", async () => {
			mockRepo.getOrganizationSizeLimitIdByUnitId.mockResolvedValue({
				id: "org-limit-1",
				storageLimitBytes: 1000,
				storageUsedBytes: 100,
			});
			mockRepo.create.mockResolvedValue({ id: "new-limit" });

			await expect(
				service.create(
					{ unitId: "unit-1", storageLimitBytes: 200 } as UnitSizeLimitDto,
					mockUser,
				),
			).resolves.not.toThrow();

			expect(mockRepo.create).toHaveBeenCalled();
		});
	});
});
