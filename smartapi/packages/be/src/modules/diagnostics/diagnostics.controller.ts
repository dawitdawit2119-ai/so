import { IsPublic } from "../auth/decorators/public.decorator";
import { Controller, Get, Req } from "@nestjs/common";
import type { Request } from "express";
import { DiagnosticsService } from "./diagnostics.service";

@Controller()
export class DiagnosticsController {
	constructor(private readonly diagnosticsService: DiagnosticsService) {}

	@Get("health")
	@IsPublic()
	async health(@Req() req: Request) {
		return this.diagnosticsService.runHealth(req);
	}
}
