import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { useContainer } from "class-validator";
import { HttpExceptionFilter } from "@/so/utils/services/exception-handler.service";
import { HttpLoggingInterceptor } from "@/so/utils/services/http-logging.interceptor";
import {
	CURRENT_ORGANIZATION_ID,
	CURRENT_POSITION_ID,
	CURRENT_PROJECT_ID,
	CURRENT_UNIT_ID,
	DELEGATOR_POSITION_ID,
} from "@/so/utils/constants/tenant.constant";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import * as bodyParser from "body-parser";
import { NestExpressApplication } from "@nestjs/platform-express";
import { SwaggerTheme, SwaggerThemeNameEnum } from "swagger-themes"; // 1. Import themes

const defaultOrigins = [
	"http://localhost:5173",
	"http://192.168.100.22:5173",
	"http://192.168.100.19:5173",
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
	allowedOrigins.push("http://localhost:5173", "http://192.168.137.204:5173");
	allowedOrigins.push("http://localhost:3000");
}

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule, {
		cors: true,
		logger: ["debug", "error", "log", "verbose", "warn"],
		bodyParser: false,
	});

	useContainer(app.select(AppModule), { fallbackOnErrors: true });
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

	// if (process.env.NODE_ENV !== "production") {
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

	const theme = new SwaggerTheme();
	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup("docs", app, document, {
		jsonDocumentUrl: "/api-json",
		customCss: theme.getBuffer(SwaggerThemeNameEnum.DRACULA), // Options: DARK, DRACULA, MATERIAL, NORD, etc.
		swaggerOptions: {
			docExpansion: "none",
			filter: true,
			showRequestDuration: true,
			persistAuthorization: true,
		},
		customSiteTitle: "Smart Office Identity and Access Management API",
	});
	// }

	app.startAllMicroservices();

	await app.listen(process.env.PORT || 3000).then(async () => {
		console.log(`API URL: ${await app.getUrl()}`);
	});
}

bootstrap();
