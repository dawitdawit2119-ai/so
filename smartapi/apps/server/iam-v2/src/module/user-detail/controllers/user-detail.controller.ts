import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { UserDetailService } from "../services/user-detail.service";

@ApiTags("User details")
@Controller("user-details")
export class UserDetailController {
	constructor(private readonly userDetailService: UserDetailService) {}

	@Get()
	findAll() {
		return this.userDetailService.findAll();
	}
}
