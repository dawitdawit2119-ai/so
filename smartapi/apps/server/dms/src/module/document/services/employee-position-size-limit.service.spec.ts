import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DmsErrors } from "src/util/dms-errors";
import { EmployeePositionSizeLimitDto } from "../dtos/size-limit.dto";
import { EmployeePositionSizeLimitRepository } from "../repositories/employee-position-size-limit.repository";
import { EmployeePositionSizeLimitService } from "./employee-position-size-limit.service";

const mockRepo = {
	getPositionSizeLimitIdByEmployeePositionId: jest.fn(),
	create: jest.fn(),
	findAll: jest.fn(),
	findOne: jest.fn(),
	update: jest.fn(),
	delete: jest.fn(),
	getModelName: jest.fn().mockReturnValue("EmployeePositionSizeLimit"),
};

const mockUser = { id: "user-1" } as TCurrentUser;

describe("EmployeePositionSizeLimitService", () => {
	let service: EmployeePositionSizeLimitService;

	beforeEach(async () => {
		jest.clearAllMocks();

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				EmployeePositionSizeLimitService,
				{ provide: EmployeePositionSizeLimitRepository, useValue: mockRepo },
				{ provide: "AUDIT_SERVICE", useValue: { emit: jest.fn() } },
			],
		}).compile();

		service = module.get<EmployeePositionSizeLimitService>(
			EmployeePositionSizeLimitService,
		);
	});

	describe("create", () => {
		it("throws BadRequestException with POSITION_STORAGE_LIMIT_NOT_FOUND when no position limit found", async () => {
			mockRepo.getPositionSizeLimitIdByEmployeePositionId.mockResolvedValue(
				null,
			);

			await expect(
				service.create(
					{
						employeePositionId: "ep-1",
						storageLimitBytes: 50,
					} as EmployeePositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{
						employeePositionId: "ep-1",
						storageLimitBytes: 50,
					} as EmployeePositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.POSITION_STORAGE_LIMIT_NOT_FOUND);
		});

		it("throws BadRequestException with POSITION_STORAGE_LIMIT_EXCEEDED when allocation exceeds position capacity", async () => {
			mockRepo.getPositionSizeLimitIdByEmployeePositionId.mockResolvedValue({
				id: "pos-limit-1",
				storageLimitBytes: 200,
				storageUsedBytes: 180,
			});

			await expect(
				service.create(
					{
						employeePositionId: "ep-1",
						storageLimitBytes: 50,
					} as EmployeePositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.create(
					{
						employeePositionId: "ep-1",
						storageLimitBytes: 50,
					} as EmployeePositionSizeLimitDto,
					mockUser,
				),
			).rejects.toThrow(DmsErrors.POSITION_STORAGE_LIMIT_EXCEEDED);
		});

		it("creates limit when allocation is within position capacity", async () => {
			mockRepo.getPositionSizeLimitIdByEmployeePositionId.mockResolvedValue({
				id: "pos-limit-1",
				storageLimitBytes: 500,
				storageUsedBytes: 100,
			});
			mockRepo.create.mockResolvedValue({ id: "new-ep-limit" });

			await expect(
				service.create(
					{
						employeePositionId: "ep-1",
						storageLimitBytes: 50,
					} as EmployeePositionSizeLimitDto,
					mockUser,
				),
			).resolves.not.toThrow();

			expect(mockRepo.create).toHaveBeenCalled();
		});
	});
});
