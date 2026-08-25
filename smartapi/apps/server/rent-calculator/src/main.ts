import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { NestExpressApplication } from "@nestjs/platform-express";
import * as bodyParser from "body-parser";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "@/so/utils/services/exception-handler.service";
import { HttpLoggingInterceptor } from "@/so/utils/services/http-logging.interceptor";
import {
	CURRENT_ORGANIZATION_ID,
	CURRENT_UNIT_ID,
} from "@/so/utils/constants/tenant.constant";

const defaultOrigins = [
	"http://localhost:5173",
	"http://localhost:3000",
	"https://smartoffice.aaca.gov.et",
];

const allowedOrigins = process.env.FRONTEND_URLS
	? process.env.FRONTEND_URLS.split(",").map((o) => o.trim())
	: defaultOrigins;

if (process.env.NODE_ENV !== "production") {
	allowedOrigins.push("http://localhost:5173");
	allowedOrigins.push("http://192.168.0.118:5173");
}

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule, {
		cors: true,
		logger: ["debug", "error", "log", "verbose", "warn"],
		bodyParser: false,
	});

	app.use(bodyParser.json({ limit: "10mb" }));
	app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

	app.enable("trust proxy");
	app.enableCors({ origin: allowedOrigins, credentials: true });
	app.setGlobalPrefix("api");
	app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
	app.useGlobalFilters(new HttpExceptionFilter());
	app.useGlobalInterceptors(new HttpLoggingInterceptor());

	if (process.env.NODE_ENV !== "production") {
		const config = new DocumentBuilder()
			.setTitle("Rent Calculator API")
			.setDescription("API documentation for the FHC Rent Calculator Service")
			.setVersion("1.0")
			.addBearerAuth()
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
			.build();

		const document = SwaggerModule.createDocument(app, config);
		SwaggerModule.setup("docs", app, document, {
			jsonDocumentUrl: "/api-json",
			swaggerOptions: {
				docExpansion: "none",
				filter: true,
				showRequestDuration: true,
			},
			customSiteTitle: "Rent Calculator API",
		});
	}

	await app.listen(process.env.PORT || 3006);
}

bootstrap();
