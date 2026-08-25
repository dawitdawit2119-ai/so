import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateTicketDiscountRuleDto,
	UpdateTicketDiscountRuleDto,
} from "../dtos/ticket-discount-rule.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TicketDiscountRule } from "@/so/entities/ticketing/ticket-discount-rule.entity";
import { TicketDiscountRuleService } from "../services/ticket-discount-rule.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateTicketDiscountRuleDto,
	updateDto: UpdateTicketDiscountRuleDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-discount-rules", version: "1" })
@ApiTags("Ticketing: Ticket Discount Rule")
@ApiBearerAuth()
export class TicketDiscountRuleController extends TEntityCrudController<TicketDiscountRule>(
	options,
) {
	constructor(
		protected readonly ticketDiscountRuleService: TicketDiscountRuleService,
	) {
		super(ticketDiscountRuleService);
	}
}
