import * as dotenv from "dotenv";
import { existsSync } from "node:fs";
import {
	CURRENT_ORGANIZATION_ID,
	CURRENT_POSITION_ID,
	CURRENT_PROJECT_ID,
	CURRENT_UNIT_ID,
	DELEGATOR_POSITION_ID,
} from "@/so/utils/constants/tenant.constant";
import { HttpExceptionFilter } from "@/so/utils/services/exception-handler.service";
import { HttpLoggingInterceptor } from "@/so/utils/services/http-logging.interceptor";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import * as bodyParser from "body-parser";

dotenv.config({ path: ".env" });

if (!process.env.APP_NAME || process.env.APP_NAME === "iam") {
	process.env.APP_NAME = "dms";
}
if (!process.env.DATABASE_SCHEMA || process.env.DATABASE_SCHEMA === "iam") {
	process.env.DATABASE_SCHEMA = "dms";
}
// TypeORM entity/migration paths are resolved when typeorm.config is first imported.
if (
	!process.env.DEPLOYMENT_DEVICE &&
	existsSync("/app/apps/server/dms/package.json")
) {
	process.env.DEPLOYMENT_DEVICE = "server";
}

const defaultOrigins = [
	"http://localhost:5173",
	"http://localhost:3000",
	"http://smart-dev.smart.aaca.gov.et",
	"http://smartoffice.gojobet.com",
	"http://okr-dev.smart.aaca.gov.et",
	"https://smartoffice.aaca.gov.et",
	"http://performance-dev.smart.aaca.gov.et",
	"http://all.smart.aaca.gov.et",
];

const allowedOrigins = process.env.FRONTEND_URLS
	? process.env.FRONTEND_URLS.split(",").map((o) => o.trim())
	: defaultOrigins;

if (process.env.NODE_ENV !== "production") {
	allowedOrigins.push(
		"http://localhost:5173",
		"http://192.168.100.22:5173",
		"http://192.168.137.204:5173",
	);
}

async function bootstrap() {
	const { AppModule } = await import("./app.module");
	const app = await NestFactory.create<NestExpressApplication>(AppModule, {
		logger: ["debug", "error", "log", "verbose", "warn"],
		bodyParser: false,
	});

	app.use(bodyParser.json({ limit: "75mb" }));
	app.use(bodyParser.urlencoded({ extended: true, limit: "75mb" }));

	app.enable("trust proxy");
	app.enableCors({ credentials: true, origin: allowedOrigins });
	app.setGlobalPrefix("api");
	app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
	app.useGlobalFilters(new HttpExceptionFilter());
	app.useGlobalInterceptors(new HttpLoggingInterceptor());

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.RMQ,
		options: {
			urls: [process.env.RABBITMQ_URL || "amqp://localhost:5672"],
			// noAck: false,
			// queue: ERmqQueue.SMS_QUEUE,
			// queueOptions: {
			// 	durable: true,
			// },
		},
	});

	if (process.env.NODE_ENV !== "production") {
		const config = new DocumentBuilder()
			.setTitle("Smart Office Identity and Access Management")
			.setDescription("Smart Office Identity and Access Management API")
			.setVersion("1.0")
			.addBearerAuth()
			// .addGlobalParameters({
			// 	name: ORGANIZATION_TENANT_KEY_LABEL,
			// 	in: "header",
			// 	required: true,
			// })
			.addGlobalParameters({
				name: CURRENT_UNIT_ID,
				in: "header",
				required: false,
			})
			.addGlobalParameters({
				name: CURRENT_ORGANIZATION_ID,
				in: "header",
				required: false,
			})
			.addGlobalParameters({
				name: DELEGATOR_POSITION_ID,
				in: "header",
				required: false,
			})
			.addGlobalParameters({
				name: CURRENT_PROJECT_ID,
				in: "header",
				required: false,
			})
			.addGlobalParameters({
				name: CURRENT_POSITION_ID,
				in: "header",
				required: false,
			})
			.build();

		const document = SwaggerModule.createDocument(app, config);
		SwaggerModule.setup("docs", app, document, {
			jsonDocumentUrl: "/api-json",
			swaggerOptions: {
				docExpansion: "none",
				filter: true,
				showRequestDuration: true,
				persistAuthorization: true,
			},
			customSiteTitle: "Smart Office Identity and Access Management API",
		});
	}

	app.startAllMicroservices();

	const port = Number(process.env.PORT) || 3000;
	await app.listen(port, "0.0.0.0");
	Logger.log(`DMS listening on http://0.0.0.0:${port}/api`, "Bootstrap");
}

bootstrap().catch((err) => {
	Logger.error(
		"DMS failed to start",
		err instanceof Error ? err.stack : String(err),
	);
	process.exit(1);
});
