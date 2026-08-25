import { Module } from "@nestjs/common";
import { AuditClientModule } from "./mezgeb/client/client.module";
import { Reflector } from "@nestjs/core";
import { AuditListenerModule } from "./mezgeb/listener/audit.module";

@Module({
	imports: [AuditClientModule, AuditListenerModule],
	providers: [Reflector],
	exports: [],
})
export class MezgebModule {}
