import {
	EIAMDbSchema,
	EIAMEntityName,
	UnitConfiguration,
} from "@tria-plc/iamapi-common";
import { Column, Entity } from "typeorm";

@Entity({
	schema: EIAMDbSchema.IAM,
	name: EIAMEntityName.UNIT_CONFIGURATIONS,
	synchronize: process.env.DATABASE_SCHEMA === EIAMDbSchema.IAM,
})
export class UnitConfigurationExtension extends UnitConfiguration {
	@Column({
		type: "boolean",
		default: false,
		name: "can_receivers_list_have_multiple_column",
	})
	canReceiversListHaveMultipleColumn: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "sort_incoming_records_with_update_order",
	})
	sortIncomingRecordsWithUpdateOrder: boolean;

	@Column({
		type: "varchar",
		nullable: true,
		name: "default_record_language",
	})
	defaultRecordLanguage?: string;
}
