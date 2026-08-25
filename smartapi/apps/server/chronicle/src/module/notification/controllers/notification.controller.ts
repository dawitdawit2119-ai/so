import { Controller } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { NotificationDto } from "../dtos/notification.dto";

@Controller()
export class NotificationController {
	@MessagePattern({ cmd: "do_task" })
	handleTask(@Payload() data: NotificationDto) {
		console.log("Received task:", data);
		return { status: "done" };
	}
}
