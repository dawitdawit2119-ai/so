import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RecordSendingRule } from "@/so/entities/record/record/record-sending-rule.entity";
import { RecordSendingRuleController } from "./controllers/record-sending-rule.controller";
import { RecordSendingPolicyService } from "./services/record-sending-policy.service";

@Module({
	imports: [TypeOrmModule.forFeature([RecordSendingRule])],
	controllers: [RecordSendingRuleController],
	providers: [RecordSendingPolicyService],
	exports: [RecordSendingPolicyService],
})
export class RecordSendingPolicyModule {}
