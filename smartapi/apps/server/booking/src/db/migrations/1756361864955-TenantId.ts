import { MigrationInterface, QueryRunner } from "typeorm";

export class TenantId1756361864955 implements MigrationInterface {
	name = "TenantId1756361864955";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_tour_guides" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_1bc635b3799a8a6e064818b11b5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_tour_guides" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_id" uuid NOT NULL, "ticket_tour_guide_id" uuid NOT NULL, "rating" integer, "feedback" text, CONSTRAINT "PK_6cc83e6c111c890c01f4b5ffd09" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_bookings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" text NOT NULL, "proxy_name" text NOT NULL, "proxy_address" text NOT NULL, "visit_at" TIMESTAMP NOT NULL, "source" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'Reserved', "checked_in_time" TIMESTAMP, "checked_out_time" TIMESTAMP, "cancelled_time" TIMESTAMP, CONSTRAINT "PK_f896d173a2dfd9277a6e1c28af4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_visitor_payment_details" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_visitor_payment_id" uuid NOT NULL, "ticket_discount_rule_id" uuid NOT NULL, "amount" numeric NOT NULL, "is_additional" boolean NOT NULL, CONSTRAINT "PK_0bfaddb2ecae2b49d1f9c924bd9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_discount_rules" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "validation_type" character varying NOT NULL, "discount_type" character varying NOT NULL, "min" numeric NOT NULL, "max" numeric NOT NULL, "amount" numeric NOT NULL, CONSTRAINT "PK_0bf6efca3f82bfd0ef6556bf60a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_payment_details" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_payment_id" uuid NOT NULL, "ticket_booking_discount_id" uuid, "ticket_discount_rule_id" uuid, "amount" numeric NOT NULL, "is_additional" boolean NOT NULL, CONSTRAINT "PK_f02b4c4a902e8eb0461ea0b3c18" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_discounts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_payment_id" uuid NOT NULL, "discount_amount" numeric NOT NULL, "reason" text NOT NULL, CONSTRAINT "PK_990a7ee7a73fc792324b91688d7" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_payment_attachments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "ticket_booking_payment_id" uuid, CONSTRAINT "PK_0ef06100543b1e7edb7b93eca05" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_payments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_id" uuid NOT NULL, "paid_at" TIMESTAMP, "crv_number" text, "invoice_number" text, "total_price" numeric NOT NULL DEFAULT '0', "total_discount" numeric NOT NULL DEFAULT '0', "total_additional" numeric NOT NULL DEFAULT '0', "net_amount" numeric NOT NULL DEFAULT '0', CONSTRAINT "UQ_966abddc61ddf9de640609fdad3" UNIQUE ("crv_number"), CONSTRAINT "UQ_a38a363f1db402e6e15e9ba1691" UNIQUE ("invoice_number"), CONSTRAINT "REL_444ab6399e83e6959027b26ea1" UNIQUE ("ticket_booking_id"), CONSTRAINT "PK_2ab76b47284d4b165b52c256a59" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_visitor_payments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_payment_id" uuid NOT NULL, "ticket_booking_visitor_id" uuid NOT NULL, "ticket_pricing_id" uuid NOT NULL, "price" numeric NOT NULL, "total_discount" numeric NOT NULL DEFAULT '0', "total_additional" numeric NOT NULL DEFAULT '0', "net_amount" numeric NOT NULL DEFAULT '0', CONSTRAINT "PK_0726e5148a1d608d4530bfbba10" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_pricings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_category_id" uuid NOT NULL, "ticket_sub_category_id" uuid NOT NULL, "name" jsonb NOT NULL, "price" numeric NOT NULL, CONSTRAINT "PK_32ec2071fd096702c3a57587902" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_sub_categories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_category_id" uuid NOT NULL, "name" jsonb NOT NULL, CONSTRAINT "PK_540239273de11c00a5bd4a4ec39" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_categories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, CONSTRAINT "PK_6e0ee8248a3915067d3f4b64b10" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_booking_visitors" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticket_booking_id" uuid NOT NULL, "ticket_visitor_id" uuid NOT NULL, "ticket_category_id" uuid NOT NULL, "ticket_sub_category_id" uuid NOT NULL, CONSTRAINT "UQ_ticket_booking_visitor" UNIQUE ("ticket_booking_id", "ticket_visitor_id"), CONSTRAINT "PK_9f88d0866239bf0dbd94dd6820b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_visitors" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" text NOT NULL, "phone_number" text NOT NULL, "email" text, "address" text NOT NULL, "fan" text, CONSTRAINT "UQ_a5ac602f9d23594cc38354b9bf6" UNIQUE ("fan"), CONSTRAINT "PK_f375bcd656d28211a4ce32cc77d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."ticket_availabilities" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "day" character varying NOT NULL, "start_time" TIME NOT NULL, "end_time" TIME NOT NULL, CONSTRAINT "PK_23d98759fbdab2fb28c32db9454" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."asset_classifications" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, CONSTRAINT "PK_ac60c0d95ee8187bc865a1ef69f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."heritage_asset_pricings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "heritage_asset_id" uuid NOT NULL, "price_type" character varying NOT NULL DEFAULT 'Tesearch', "price" numeric NOT NULL, CONSTRAINT "PK_2e377816cc3c84babdbabbafdd8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."heritage_assets" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "origin" jsonb NOT NULL, "material" jsonb NOT NULL, "preservation_status" jsonb NOT NULL, "location" jsonb NOT NULL, "description_public" jsonb NOT NULL, "description_researcher" jsonb NOT NULL, "asset_classification_id" uuid NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_6456b3d5e02727e836daeff1353" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."museum_closed_dates" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "date" TIMESTAMP NOT NULL, "start_time" TIME NOT NULL, "end_time" TIME NOT NULL, CONSTRAINT "PK_0ba2e944774d5323685cc4b57cc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."resource_types" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb NOT NULL, "tenant_id" uuid NOT NULL, CONSTRAINT "PK_d3bca389a6c56e445c7487b245e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "payment_schedule_id" uuid NOT NULL, "payment_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amount_paid" numeric(10,2) NOT NULL, "payment_method" character varying NOT NULL, CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payment_detail_discounts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "payment_detail_id" uuid NOT NULL, "payment_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amount_paid" numeric(10,2) NOT NULL, "payment_method" character varying NOT NULL, CONSTRAINT "PK_6bba5103ac91b32b03431aaa9a1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payment_attachments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "resource_id" uuid, "payment_detail_id" uuid, CONSTRAINT "PK_f442fa837f254165ee18ead673d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payment_types" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "description" jsonb, "isActive" boolean NOT NULL DEFAULT true, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_92e5014bad5b07215ef32272a47" UNIQUE ("key"), CONSTRAINT "PK_4f84450f9fd8116e201d806c74b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payment_details" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "payment_schedule_id" uuid NOT NULL, "payment_date" TIMESTAMP WITH TIME ZONE, "amount_paid" numeric(10,2) NOT NULL, "payment_type_id" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'Pending', "payment_reference_number" character varying NOT NULL, "paymentTypeId" uuid, CONSTRAINT "PK_309f873cfbc20f57796956a1d33" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."payment_schedules" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "booking_group_id" uuid NOT NULL, "due_date" TIMESTAMP WITH TIME ZONE, "locale_due_date" jsonb, "amount_due" numeric(10,2) NOT NULL, "priceSnapshot" jsonb, "currency" character varying(3) NOT NULL, "payment_reference_number" character varying, "status" character varying NOT NULL, CONSTRAINT "PK_702b0fd91340624b75edb94e0df" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."booking_groups" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb, "customer_id" uuid NOT NULL, "version" integer NOT NULL DEFAULT '1', "status" character varying NOT NULL DEFAULT 'Pending', "submittedAt" TIMESTAMP WITH TIME ZONE, "approvedAt" TIMESTAMP WITH TIME ZONE, "booking_type" character varying NOT NULL, "tenant_id" uuid NOT NULL, CONSTRAINT "PK_aa835074e17c1686760fc14d4f9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."discount_bulks" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE, "locale_start_date" jsonb NOT NULL, "locale_end_date" jsonb, "description" jsonb, "bulk_count" integer NOT NULL, "amount" double precision NOT NULL, "currency" character varying(3), "discount_type" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_785d34376d7a8b6a0ebd672667f" UNIQUE ("key"), CONSTRAINT "PK_d8b8db0187e9d946d3a15a2e4c4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."discount_loyalties" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE, "locale_start_date" jsonb NOT NULL, "locale_end_date" jsonb, "description" jsonb, "loyalty_count" integer NOT NULL, "loyalty_validation_period" integer NOT NULL DEFAULT '12', "amount" double precision NOT NULL, "currency" character varying(3), "is_active" boolean NOT NULL, "discount_type" character varying NOT NULL, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_17eecceac7b091db2041cc2be84" UNIQUE ("key"), CONSTRAINT "PK_c5ec7d650c36e4e9578e96dbf94" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."booking_group_discounts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "booking_group_id" uuid NOT NULL, "discount_bulk_id" uuid, "discount_loyalty_id" uuid, "discount_special_id" uuid, "status" character varying NOT NULL DEFAULT 'Draft', CONSTRAINT "UQ_127f89fe512bcde650d1f64670b" UNIQUE ("booking_group_id", "discount_special_id"), CONSTRAINT "UQ_40e955a86acbad019c5218897c0" UNIQUE ("booking_group_id", "discount_loyalty_id"), CONSTRAINT "UQ_ee7b582ad234eac350030598500" UNIQUE ("booking_group_id", "discount_bulk_id"), CONSTRAINT "PK_066c285ef3406dfd07595aa285d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."discount_specials" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE, "locale_start_date" jsonb NOT NULL, "locale_end_date" jsonb, "description" jsonb, "amount" double precision NOT NULL, "currency" character varying(3), "is_active" boolean NOT NULL, "discount_type" character varying NOT NULL, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_67c049a0e1f08d9776221ef260d" UNIQUE ("key"), CONSTRAINT "PK_3eb8d0736b0e3c03c7c5f321c4b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."tenants" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "description" jsonb, "contactInfo" jsonb, "address" jsonb, CONSTRAINT "UQ_5c6e46bc16d5b24d9e1e040f114" UNIQUE ("key"), CONSTRAINT "PK_53be67a04681c66b87ee27c9321" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."price_conditions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "resource_price_id" uuid NOT NULL, "condition_type" character varying NOT NULL, "modifier_type" character varying NOT NULL, "modifierValue" numeric(10,2) NOT NULL, CONSTRAINT "PK_c8a08639248bfe14fe79edb31d5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."resource_prices" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "resource_id" uuid NOT NULL, "basePrice" numeric(10,2) NOT NULL, "currency" character varying NOT NULL, "startDate" TIMESTAMP WITH TIME ZONE, "endDate" TIMESTAMP WITH TIME ZONE, "isLatest" boolean NOT NULL DEFAULT true, "version" integer NOT NULL DEFAULT '1', CONSTRAINT "UQ_d0a1321c91e6be9b05f983e1614" UNIQUE ("resource_id", "version"), CONSTRAINT "PK_d538472f00d9ad0d36ae7bbc240" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."booking_discounts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "booking_id" uuid NOT NULL, "discount_period_id" uuid NOT NULL, "discountType" character varying NOT NULL, "discountValue" numeric(10,2) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a2c8ee32d51fd1907171025c497" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."discount_periods" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "startDate" TIMESTAMP WITH TIME ZONE NOT NULL, "endDate" TIMESTAMP WITH TIME ZONE, "localeStartDate" jsonb NOT NULL, "localeEndDate" TIMESTAMP WITH TIME ZONE, "description" jsonb, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_32e09222a7283eab5f8ddf752f0" UNIQUE ("key"), CONSTRAINT "PK_4c5661c065ff6cdb07b123ca572" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."resource_discounts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "resource_id" uuid NOT NULL, "discount_period_id" uuid NOT NULL, "discountType" character varying NOT NULL, "discountValue" numeric(10,2) NOT NULL, CONSTRAINT "PK_176357ca7103861ad9b777719f4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."resource_images" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "resource_id" uuid, CONSTRAINT "PK_a39bf6a5d077787d1c132a1249b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."booking_schedules" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "start_date_time" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date_time" TIMESTAMP WITH TIME ZONE NOT NULL, "locale_start_date_time" jsonb NOT NULL, "locale_end_date_time" jsonb NOT NULL, "resource_id" uuid NOT NULL, "booking_id" uuid NOT NULL, CONSTRAINT "PK_98abe13e5cf131652a3759a4c47" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."resources" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "capacity" integer, "description" jsonb, "resource_type_id" uuid NOT NULL, "tenant_id" uuid NOT NULL, "is_available" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_1b7ff65a66ad7de7efc2d9ef0f1" UNIQUE ("key"), CONSTRAINT "PK_632484ab9dff41bba94f9b7c85e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."bookings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "resource_id" uuid NOT NULL, "version" integer NOT NULL DEFAULT '1', "booking_group_id" uuid, "customer_id" uuid NOT NULL, "status" character varying NOT NULL DEFAULT 'Pending', "parent_booking_id" uuid, "tenant_id" uuid NOT NULL, CONSTRAINT "UQ_fde38062f4cff779c072872e609" UNIQUE ("resource_id", "booking_group_id", "version"), CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."testimonials" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "author_name" jsonb NOT NULL, "author_title" jsonb NOT NULL, "content" jsonb NOT NULL, "company" jsonb NOT NULL, "rating" integer NOT NULL, "is_active" boolean NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_63b03c608bd258f115a0a4a1060" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."pricings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb NOT NULL, "price" numeric NOT NULL, "price_type" jsonb NOT NULL, "features" jsonb NOT NULL, CONSTRAINT "PK_30c670ed2cd925e024eb3a2a1c8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."news_categories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_20eed6c3ae534e7721fa44874a3" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."news" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "slug" character varying NOT NULL, "description" jsonb NOT NULL, "content" jsonb NOT NULL, "location" jsonb NOT NULL, "read_time_label" jsonb NOT NULL, "tags" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "published_at" TIMESTAMP, "status" character varying NOT NULL, "news_category_id" uuid NOT NULL, CONSTRAINT "UQ_d09152c44881b7620e12d6df099" UNIQUE ("slug"), CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."social-medias" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "platform" jsonb NOT NULL, "url" text NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_5a66337001b7f340f02bf636bc1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."messages" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "full_name" text NOT NULL, "email_address" text NOT NULL, "subject" text NOT NULL, "message" text NOT NULL, "subscribe" boolean NOT NULL, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."gallerys" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb NOT NULL, "tags" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL, CONSTRAINT "PK_aa871fed146070bedf042f9f606" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."exhibits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" text NOT NULL, "content" text NOT NULL, "location" text NOT NULL, "opening_type" character varying NOT NULL, "start_date" TIMESTAMP, "end_date" TIMESTAMP, "fileInfo" jsonb, "isCurrent" boolean NOT NULL DEFAULT false, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_63888935e8c674f871d4f851eea" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."event_categories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_a6368447a61afbf9def09fd81af" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."events" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "slug" character varying NOT NULL, "description" jsonb NOT NULL, "content" jsonb NOT NULL, "location" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "start_time" TIMESTAMP, "end_time" TIMESTAMP, "event_category_id" uuid NOT NULL, CONSTRAINT "UQ_05bd884c03d3f424e2204bd14cd" UNIQUE ("slug"), CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."contacts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "map" text NOT NULL, "contact_info" jsonb NOT NULL, "opening_hours" jsonb NOT NULL, CONSTRAINT "PK_b99cd40cfd66a99f1571f4f72e6" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."carousel_items" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb NOT NULL, "link_title" jsonb NOT NULL, "link" text NOT NULL, "sort_order" integer NOT NULL, "fileInfo" jsonb, "isCurrent" boolean NOT NULL DEFAULT false, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_8637c120a5351777635ffeb3e14" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."announcements" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "slug" character varying NOT NULL, "content" jsonb NOT NULL, "meta_description" jsonb NOT NULL, "type" character varying NOT NULL, "publish_at" TIMESTAMP, "expire_at" TIMESTAMP, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_3f4ccb3c30c255c7f3cb470f898" UNIQUE ("slug"), CONSTRAINT "PK_b3ad760876ff2e19d58e05dc8b0" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."about_us" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "company_name" jsonb NOT NULL, "slogan" jsonb NOT NULL, "our_story" jsonb NOT NULL, "features" jsonb NOT NULL, "experience" jsonb NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "ourStoryFileInfo" jsonb, CONSTRAINT "PK_f9643a00dea811eecf941ab4fdc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_tour_guides" ADD CONSTRAINT "FK_e49688f4dd108194827a152912d" FOREIGN KEY ("ticket_booking_id") REFERENCES "booking"."ticket_bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_tour_guides" ADD CONSTRAINT "FK_d1020d56ce76d75b75cb41ccfbb" FOREIGN KEY ("ticket_tour_guide_id") REFERENCES "booking"."ticket_tour_guides"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payment_details" ADD CONSTRAINT "FK_f8b918049ce08ed8bcc295ebe4d" FOREIGN KEY ("ticket_booking_visitor_payment_id") REFERENCES "booking"."ticket_booking_visitor_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payment_details" ADD CONSTRAINT "FK_100034ddb2534f74f4370343fed" FOREIGN KEY ("ticket_discount_rule_id") REFERENCES "booking"."ticket_discount_rules"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" ADD CONSTRAINT "FK_7522974f6f070c6e45cb939e2cb" FOREIGN KEY ("ticket_booking_payment_id") REFERENCES "booking"."ticket_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" ADD CONSTRAINT "FK_b0b1f467e6dc18b6d0f1ec10be8" FOREIGN KEY ("ticket_booking_discount_id") REFERENCES "booking"."ticket_booking_discounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" ADD CONSTRAINT "FK_0f0bd98859401d21b3d08cc1316" FOREIGN KEY ("ticket_discount_rule_id") REFERENCES "booking"."ticket_discount_rules"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_discounts" ADD CONSTRAINT "FK_445c19a87d1ebe12683115869ee" FOREIGN KEY ("ticket_booking_payment_id") REFERENCES "booking"."ticket_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_attachments" ADD CONSTRAINT "FK_ddd1ed693f33f5db7820f3c19f3" FOREIGN KEY ("ticket_booking_payment_id") REFERENCES "booking"."ticket_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payments" ADD CONSTRAINT "FK_444ab6399e83e6959027b26ea16" FOREIGN KEY ("ticket_booking_id") REFERENCES "booking"."ticket_bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" ADD CONSTRAINT "FK_d5e12938fa882e6ad53eccea263" FOREIGN KEY ("ticket_booking_payment_id") REFERENCES "booking"."ticket_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" ADD CONSTRAINT "FK_99cd8b8a694548b319c2c99b1f5" FOREIGN KEY ("ticket_booking_visitor_id") REFERENCES "booking"."ticket_booking_visitors"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" ADD CONSTRAINT "FK_bd6a4a16ac5c461a5dc3947e250" FOREIGN KEY ("ticket_pricing_id") REFERENCES "booking"."ticket_pricings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_pricings" ADD CONSTRAINT "FK_e5911ca9c727b49d061b7103cc6" FOREIGN KEY ("ticket_category_id") REFERENCES "booking"."ticket_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_pricings" ADD CONSTRAINT "FK_7a7feb5721535c01043b80a1df2" FOREIGN KEY ("ticket_sub_category_id") REFERENCES "booking"."ticket_sub_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_sub_categories" ADD CONSTRAINT "FK_30178494a5050213384b5f29b16" FOREIGN KEY ("ticket_category_id") REFERENCES "booking"."ticket_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" ADD CONSTRAINT "FK_7f5a8af58529e05c4c4418f26d9" FOREIGN KEY ("ticket_booking_id") REFERENCES "booking"."ticket_bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" ADD CONSTRAINT "FK_dce99736c39ee0a0fb44b60a38a" FOREIGN KEY ("ticket_visitor_id") REFERENCES "booking"."ticket_visitors"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" ADD CONSTRAINT "FK_3ef602f529e5912b2b65a06afd6" FOREIGN KEY ("ticket_category_id") REFERENCES "booking"."ticket_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" ADD CONSTRAINT "FK_6bb1393cf07c63773486c078e07" FOREIGN KEY ("ticket_sub_category_id") REFERENCES "booking"."ticket_sub_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ADD CONSTRAINT "FK_971febedaff9451e8fdd357eac9" FOREIGN KEY ("heritage_asset_id") REFERENCES "booking"."heritage_assets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_assets" ADD CONSTRAINT "FK_d565ae18b8931fd0445dae52f8e" FOREIGN KEY ("asset_classification_id") REFERENCES "booking"."asset_classifications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_types" ADD CONSTRAINT "FK_179aa03a25ef5de8e944dbcce05" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payments" ADD CONSTRAINT "FK_ed770e31605c42f743cd359f74b" FOREIGN KEY ("payment_schedule_id") REFERENCES "booking"."payment_schedules"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_detail_discounts" ADD CONSTRAINT "FK_6d2d63b3297fe88f04aeda5889f" FOREIGN KEY ("payment_detail_id") REFERENCES "booking"."payment_details"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_attachments" ADD CONSTRAINT "FK_37ae37847ceed0c814b7264375b" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_attachments" ADD CONSTRAINT "FK_5fee1599f8d7c619af6e13efab2" FOREIGN KEY ("payment_detail_id") REFERENCES "booking"."payment_details"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_types" ADD CONSTRAINT "FK_4fe5b8672e9fd98b53d915eb3af" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_details" ADD CONSTRAINT "FK_96b1eb742e7f6cf6ba72c254cec" FOREIGN KEY ("payment_schedule_id") REFERENCES "booking"."payment_schedules"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_details" ADD CONSTRAINT "FK_01b5d42b1cbf4ab1674850a8d46" FOREIGN KEY ("paymentTypeId") REFERENCES "booking"."payment_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_schedules" ADD CONSTRAINT "FK_787f38132b9008b646803b1f77b" FOREIGN KEY ("booking_group_id") REFERENCES "booking"."booking_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_groups" ADD CONSTRAINT "FK_485507faabec045f698ba323db9" FOREIGN KEY ("customer_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_groups" ADD CONSTRAINT "FK_b2471816eb5f832f49c677c7854" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_bulks" ADD CONSTRAINT "FK_a839a702021ffb3318fece56c72" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_loyalties" ADD CONSTRAINT "FK_9a4e2fe4bfe44a34d4dc739a3d9" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" ADD CONSTRAINT "FK_f1509e671786135c2fbecc217d4" FOREIGN KEY ("booking_group_id") REFERENCES "booking"."booking_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" ADD CONSTRAINT "FK_fd14169d30b737232c9af842ada" FOREIGN KEY ("discount_bulk_id") REFERENCES "booking"."discount_bulks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" ADD CONSTRAINT "FK_84ab05924b73181788568b76232" FOREIGN KEY ("discount_loyalty_id") REFERENCES "booking"."discount_loyalties"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" ADD CONSTRAINT "FK_05102131efe98226472a3497b83" FOREIGN KEY ("discount_special_id") REFERENCES "booking"."discount_specials"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_specials" ADD CONSTRAINT "FK_b96e50e62e6804a7f60e0aa575b" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."price_conditions" ADD CONSTRAINT "FK_690520458ca2fc0a4b1ee79f6a8" FOREIGN KEY ("resource_price_id") REFERENCES "booking"."resource_prices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_prices" ADD CONSTRAINT "FK_e378f0e1bd727ce422004a3f247" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_discounts" ADD CONSTRAINT "FK_7f5a816917deecb8d6901db9c6f" FOREIGN KEY ("booking_id") REFERENCES "booking"."bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_discounts" ADD CONSTRAINT "FK_cd43633ecd3d38055ff431e5336" FOREIGN KEY ("discount_period_id") REFERENCES "booking"."discount_periods"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" ADD CONSTRAINT "FK_aa0e3c874d05225f46d506c4607" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_discounts" ADD CONSTRAINT "FK_8509878d5eca276506e68dc9ab8" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_discounts" ADD CONSTRAINT "FK_c0cc3f664b9d6551af6b9e9538d" FOREIGN KEY ("discount_period_id") REFERENCES "booking"."discount_periods"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_images" ADD CONSTRAINT "FK_118223efbcdaf921831f9ed5d8c" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_schedules" ADD CONSTRAINT "FK_d5a7a34904a2f864f2d09df2974" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_schedules" ADD CONSTRAINT "FK_772149731ab811839c6441a1df9" FOREIGN KEY ("booking_id") REFERENCES "booking"."bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resources" ADD CONSTRAINT "FK_815c88644712b96b7a9f10e3582" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resources" ADD CONSTRAINT "FK_609437a6806647507a863bf2166" FOREIGN KEY ("resource_type_id") REFERENCES "booking"."resource_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" ADD CONSTRAINT "FK_1bc7084747feb2722dacc3d70f1" FOREIGN KEY ("resource_id") REFERENCES "booking"."resources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" ADD CONSTRAINT "FK_a22e93c67830ebbe962d36149a2" FOREIGN KEY ("booking_group_id") REFERENCES "booking"."booking_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" ADD CONSTRAINT "FK_8e21b7ae33e7b0673270de4146f" FOREIGN KEY ("customer_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" ADD CONSTRAINT "FK_af822a7f54aca1ad1c97f14cea4" FOREIGN KEY ("parent_booking_id") REFERENCES "booking"."bookings"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" ADD CONSTRAINT "FK_0c41823fa6a879a6aeba1774657" FOREIGN KEY ("tenant_id") REFERENCES "booking"."tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."news" ADD CONSTRAINT "FK_6a93928e58e5e6f0a3a5ef3e2f2" FOREIGN KEY ("news_category_id") REFERENCES "booking"."news_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."events" ADD CONSTRAINT "FK_254d9b91b0b73ce83e5aec30652" FOREIGN KEY ("event_category_id") REFERENCES "booking"."event_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."events" DROP CONSTRAINT "FK_254d9b91b0b73ce83e5aec30652"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."news" DROP CONSTRAINT "FK_6a93928e58e5e6f0a3a5ef3e2f2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" DROP CONSTRAINT "FK_0c41823fa6a879a6aeba1774657"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" DROP CONSTRAINT "FK_af822a7f54aca1ad1c97f14cea4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" DROP CONSTRAINT "FK_8e21b7ae33e7b0673270de4146f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" DROP CONSTRAINT "FK_a22e93c67830ebbe962d36149a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."bookings" DROP CONSTRAINT "FK_1bc7084747feb2722dacc3d70f1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resources" DROP CONSTRAINT "FK_609437a6806647507a863bf2166"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resources" DROP CONSTRAINT "FK_815c88644712b96b7a9f10e3582"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_schedules" DROP CONSTRAINT "FK_772149731ab811839c6441a1df9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_schedules" DROP CONSTRAINT "FK_d5a7a34904a2f864f2d09df2974"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_images" DROP CONSTRAINT "FK_118223efbcdaf921831f9ed5d8c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_discounts" DROP CONSTRAINT "FK_c0cc3f664b9d6551af6b9e9538d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_discounts" DROP CONSTRAINT "FK_8509878d5eca276506e68dc9ab8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" DROP CONSTRAINT "FK_aa0e3c874d05225f46d506c4607"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_discounts" DROP CONSTRAINT "FK_cd43633ecd3d38055ff431e5336"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_discounts" DROP CONSTRAINT "FK_7f5a816917deecb8d6901db9c6f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_prices" DROP CONSTRAINT "FK_e378f0e1bd727ce422004a3f247"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."price_conditions" DROP CONSTRAINT "FK_690520458ca2fc0a4b1ee79f6a8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_specials" DROP CONSTRAINT "FK_b96e50e62e6804a7f60e0aa575b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" DROP CONSTRAINT "FK_05102131efe98226472a3497b83"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" DROP CONSTRAINT "FK_84ab05924b73181788568b76232"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" DROP CONSTRAINT "FK_fd14169d30b737232c9af842ada"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_group_discounts" DROP CONSTRAINT "FK_f1509e671786135c2fbecc217d4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_loyalties" DROP CONSTRAINT "FK_9a4e2fe4bfe44a34d4dc739a3d9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_bulks" DROP CONSTRAINT "FK_a839a702021ffb3318fece56c72"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_groups" DROP CONSTRAINT "FK_b2471816eb5f832f49c677c7854"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."booking_groups" DROP CONSTRAINT "FK_485507faabec045f698ba323db9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_schedules" DROP CONSTRAINT "FK_787f38132b9008b646803b1f77b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_details" DROP CONSTRAINT "FK_01b5d42b1cbf4ab1674850a8d46"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_details" DROP CONSTRAINT "FK_96b1eb742e7f6cf6ba72c254cec"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_types" DROP CONSTRAINT "FK_4fe5b8672e9fd98b53d915eb3af"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_attachments" DROP CONSTRAINT "FK_5fee1599f8d7c619af6e13efab2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_attachments" DROP CONSTRAINT "FK_37ae37847ceed0c814b7264375b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payment_detail_discounts" DROP CONSTRAINT "FK_6d2d63b3297fe88f04aeda5889f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."payments" DROP CONSTRAINT "FK_ed770e31605c42f743cd359f74b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."resource_types" DROP CONSTRAINT "FK_179aa03a25ef5de8e944dbcce05"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_assets" DROP CONSTRAINT "FK_d565ae18b8931fd0445dae52f8e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" DROP CONSTRAINT "FK_971febedaff9451e8fdd357eac9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" DROP CONSTRAINT "FK_6bb1393cf07c63773486c078e07"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" DROP CONSTRAINT "FK_3ef602f529e5912b2b65a06afd6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" DROP CONSTRAINT "FK_dce99736c39ee0a0fb44b60a38a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitors" DROP CONSTRAINT "FK_7f5a8af58529e05c4c4418f26d9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_sub_categories" DROP CONSTRAINT "FK_30178494a5050213384b5f29b16"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_pricings" DROP CONSTRAINT "FK_7a7feb5721535c01043b80a1df2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_pricings" DROP CONSTRAINT "FK_e5911ca9c727b49d061b7103cc6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" DROP CONSTRAINT "FK_bd6a4a16ac5c461a5dc3947e250"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" DROP CONSTRAINT "FK_99cd8b8a694548b319c2c99b1f5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payments" DROP CONSTRAINT "FK_d5e12938fa882e6ad53eccea263"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payments" DROP CONSTRAINT "FK_444ab6399e83e6959027b26ea16"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_attachments" DROP CONSTRAINT "FK_ddd1ed693f33f5db7820f3c19f3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_discounts" DROP CONSTRAINT "FK_445c19a87d1ebe12683115869ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" DROP CONSTRAINT "FK_0f0bd98859401d21b3d08cc1316"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" DROP CONSTRAINT "FK_b0b1f467e6dc18b6d0f1ec10be8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payment_details" DROP CONSTRAINT "FK_7522974f6f070c6e45cb939e2cb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payment_details" DROP CONSTRAINT "FK_100034ddb2534f74f4370343fed"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_visitor_payment_details" DROP CONSTRAINT "FK_f8b918049ce08ed8bcc295ebe4d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_tour_guides" DROP CONSTRAINT "FK_d1020d56ce76d75b75cb41ccfbb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_tour_guides" DROP CONSTRAINT "FK_e49688f4dd108194827a152912d"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."about_us"`);
		await queryRunner.query(`DROP TABLE "booking"."announcements"`);
		await queryRunner.query(`DROP TABLE "booking"."carousel_items"`);
		await queryRunner.query(`DROP TABLE "booking"."contacts"`);
		await queryRunner.query(`DROP TABLE "booking"."events"`);
		await queryRunner.query(`DROP TABLE "booking"."event_categories"`);
		await queryRunner.query(`DROP TABLE "booking"."exhibits"`);
		await queryRunner.query(`DROP TABLE "booking"."gallerys"`);
		await queryRunner.query(`DROP TABLE "booking"."messages"`);
		await queryRunner.query(`DROP TABLE "booking"."social-medias"`);
		await queryRunner.query(`DROP TABLE "booking"."news"`);
		await queryRunner.query(`DROP TABLE "booking"."news_categories"`);
		await queryRunner.query(`DROP TABLE "booking"."pricings"`);
		await queryRunner.query(`DROP TABLE "booking"."testimonials"`);
		await queryRunner.query(`DROP TABLE "booking"."bookings"`);
		await queryRunner.query(`DROP TABLE "booking"."resources"`);
		await queryRunner.query(`DROP TABLE "booking"."booking_schedules"`);
		await queryRunner.query(`DROP TABLE "booking"."resource_images"`);
		await queryRunner.query(`DROP TABLE "booking"."resource_discounts"`);
		await queryRunner.query(`DROP TABLE "booking"."discount_periods"`);
		await queryRunner.query(`DROP TABLE "booking"."booking_discounts"`);
		await queryRunner.query(`DROP TABLE "booking"."resource_prices"`);
		await queryRunner.query(`DROP TABLE "booking"."price_conditions"`);
		await queryRunner.query(`DROP TABLE "booking"."tenants"`);
		await queryRunner.query(`DROP TABLE "booking"."discount_specials"`);
		await queryRunner.query(`DROP TABLE "booking"."booking_group_discounts"`);
		await queryRunner.query(`DROP TABLE "booking"."discount_loyalties"`);
		await queryRunner.query(`DROP TABLE "booking"."discount_bulks"`);
		await queryRunner.query(`DROP TABLE "booking"."booking_groups"`);
		await queryRunner.query(`DROP TABLE "booking"."payment_schedules"`);
		await queryRunner.query(`DROP TABLE "booking"."payment_details"`);
		await queryRunner.query(`DROP TABLE "booking"."payment_types"`);
		await queryRunner.query(`DROP TABLE "booking"."payment_attachments"`);
		await queryRunner.query(`DROP TABLE "booking"."payment_detail_discounts"`);
		await queryRunner.query(`DROP TABLE "booking"."payments"`);
		await queryRunner.query(`DROP TABLE "booking"."resource_types"`);
		await queryRunner.query(`DROP TABLE "booking"."museum_closed_dates"`);
		await queryRunner.query(`DROP TABLE "booking"."heritage_assets"`);
		await queryRunner.query(`DROP TABLE "booking"."heritage_asset_pricings"`);
		await queryRunner.query(`DROP TABLE "booking"."asset_classifications"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_availabilities"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_visitors"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_booking_visitors"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_categories"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_sub_categories"`);
		await queryRunner.query(`DROP TABLE "booking"."ticket_pricings"`);
		await queryRunner.query(
			`DROP TABLE "booking"."ticket_booking_visitor_payments"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."ticket_booking_payments"`);
		await queryRunner.query(
			`DROP TABLE "booking"."ticket_booking_payment_attachments"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."ticket_booking_discounts"`);
		await queryRunner.query(
			`DROP TABLE "booking"."ticket_booking_payment_details"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."ticket_discount_rules"`);
		await queryRunner.query(
			`DROP TABLE "booking"."ticket_booking_visitor_payment_details"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."ticket_bookings"`);
		await queryRunner.query(
			`DROP TABLE "booking"."ticket_booking_tour_guides"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."ticket_tour_guides"`);
	}
}
