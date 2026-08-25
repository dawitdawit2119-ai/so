import { AchievementRepository } from "../repositories/achievement.repository";
import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";

/**
 * Recomputes stored parent expectation values and task weight chains on startup
 * so historical data stays aligned with rollup rules without a manual API call.
 */
@Injectable()
export class PerformanceRollupBootstrapService
	implements OnApplicationBootstrap
{
	private readonly logger = new Logger(PerformanceRollupBootstrapService.name);

	constructor(private readonly achievementRepository: AchievementRepository) {}

	async onApplicationBootstrap() {
		if (process.env.NODE_ENV === "test") {
			return;
		}

		if (process.env.PERFORMANCE_RECOMPUTE_ROLLUPS_ON_STARTUP === "false") {
			this.logger.log(
				"Skipping performance rollup bootstrap (PERFORMANCE_RECOMPUTE_ROLLUPS_ON_STARTUP=false)",
			);
			return;
		}

		try {
			const { detailTasksProcessed } =
				await this.achievementRepository.recomputeAllPerformanceRollups();
			this.logger.log(
				`Performance rollups recomputed for ${detailTasksProcessed} detail task(s)`,
			);
		} catch (error) {
			this.logger.error(
				"Performance rollup bootstrap failed; stored weights may be stale until the next achievement post",
				error instanceof Error ? error.stack : String(error),
			);
		}
	}
}
