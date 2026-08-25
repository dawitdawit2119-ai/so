/**
 * Must be the first import in main.ts.
 *
 * MinioModule.register(minioConfig) reads process.env at the moment minio.config.js
 * is require()d — which happens during the static module-resolution chain, before
 * NestFactory.create() and therefore before ConfigModule.forRoot() can call
 * dotenv.config(). This file loads the .env early enough to beat that window.
 */
import * as dotenv from "dotenv";

dotenv.config();
