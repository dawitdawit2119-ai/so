import { Module } from "@nestjs/common";
import { DmsEventsController } from "./events.controller";
import { DmsEventsService } from "./events.service";

@Module({
	controllers: [DmsEventsController],
	providers: [DmsEventsService],
	exports: [DmsEventsService],
})
export class DmsEventsModule {}
