import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketVisitorDto,
	UpdateTicketVisitorDto,
} from "../dtos/ticket-visitor.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TicketVisitor } from "@/so/entities/ticketing/ticket-visitor.entity";
import { TicketVisitorService } from "../services/ticket-visitor.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketVisitorDto,
	updateDto: UpdateTicketVisitorDto,
};

@Controller({ path: "ticket-visitors", version: "1" })
@ApiTags("Ticketing: Ticket Visitor")
@ApiBearerAuth()
export class TicketVisitorController extends TEntityCrudController<TicketVisitor>(
	options,
) {
	constructor(protected readonly ticketVisitorService: TicketVisitorService) {
		super(ticketVisitorService);
	}
}
