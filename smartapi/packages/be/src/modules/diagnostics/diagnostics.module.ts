import { HttpModule } from "@nestjs/axios";
import { DynamicModule, Module } from "@nestjs/common";
import { FileUploadModule } from "../minio/minio.module";
import { DIAGNOSTICS_MODULE_OPTIONS } from "./diagnostics.constants";
import { DiagnosticsController } from "./diagnostics.controller";
import { DiagnosticsService } from "./diagnostics.service";
import { TDiagnosticsModuleOptions } from "./diagnostics.types";

@Module({
	imports: [HttpModule, FileUploadModule],
	controllers: [DiagnosticsController],
	providers: [DiagnosticsService],
	exports: [DiagnosticsService],
})
export class DiagnosticsModule {
	static register(options: TDiagnosticsModuleOptions): DynamicModule {
		return {
			module: DiagnosticsModule,
			imports: [HttpModule, FileUploadModule],
			controllers: [DiagnosticsController],
			providers: [
				{
					provide: DIAGNOSTICS_MODULE_OPTIONS,
					useValue: options,
				},
				DiagnosticsService,
			],
			exports: [DiagnosticsService],
		};
	}
}
