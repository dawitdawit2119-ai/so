import "./dotenv-preload";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import {
	CURRENT_POSITION_ID,
	CURRENT_PROJECT_ID,
	DELEGATOR_POSITION_ID,
	ORGANIZATION_UNIT_ID,
	TENANT_ID,
} from "@tria-plc/api-common/utils/constants/tenant.constant";
import { HttpExceptionFilter } from "@tria-plc/api-common/utils/services/exception-handler.service";
import * as bodyParser from "body-parser";
import { IamModule } from "@tria-plc/iamapi-common";
import { AppModule } from "./app.module";

const defaultOrigins = ["http://localhost:3000"];

const allowedOrigins = process.env.FRONTEND_URLS
	? process.env.FRONTEND_URLS.split(",").map((o) => o.trim())
	: defaultOrigins;

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule, {
		logger: ["debug", "error", "log", "verbose", "warn"],
	});

	app.use(bodyParser.json({ limit: "10mb" }));
	app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

	app.enable("trust proxy");

	app.enableCors({
		origin: process.env.NODE_ENV === "production" ? allowedOrigins : true,
		credentials: true,
	});
	app.setGlobalPrefix("api");
	app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
	app.useGlobalFilters(new HttpExceptionFilter());

	if (process.env.NODE_ENV !== "production") {
		const config = new DocumentBuilder()
			.setTitle("IAM v2 API")
			.setDescription(
				"Package-consumer IAM service — wraps @tria-plc/iamapi-common",
			)
			.setVersion("1.0")
			.addBearerAuth()
			.addGlobalParameters({ name: TENANT_ID, in: "header", required: false })
			.addGlobalParameters({
				name: ORGANIZATION_UNIT_ID,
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

		const document = SwaggerModule.createDocument(app, config, {
			deepScanRoutes: true,
			include: [AppModule, IamModule],
		});

		SwaggerModule.setup("docs", app, document, {
			jsonDocumentUrl: "/api-json",
			swaggerOptions: {
				docExpansion: "none",
				filter: true,
				showRequestDuration: true,
				persistAuthorization: true,
			},
			customSiteTitle: "IAM v2 API",
		});
	}

	await app.listen(process.env.PORT || 3011).then(() => {
		console.log(`IAM v2 API is running on port ${process.env.PORT || 3011}`);
		console.log(
			`Swagger docs: http://localhost:${process.env.PORT || 3011}/docs`,
		);
	});
}

bootstrap();
