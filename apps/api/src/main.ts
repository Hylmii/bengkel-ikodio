import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";

import { AppModule } from "./app.module";

// Bootstrap aplikasi NestJS.
// Konfigurasi sengaja dibuat eksplisit (bukan via decorator helper) supaya
// gampang ditelusuri saat debugging di production.
async function jalankan() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const konfig = app.get(ConfigService);
  const port = konfig.get<number>("PORT") ?? 4000;
  const asalDiizinkan = (konfig.get<string>("CORS_ORIGINS") ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim());

  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors({
    origin: asalDiizinkan,
    credentials: true,
  });

  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Swagger hanya diaktifkan di environment non-production.
  if (konfig.get<string>("NODE_ENV") !== "production") {
    const dokumen = new DocumentBuilder()
      .setTitle("Ikodio Bengkel API")
      .setDescription("REST API resmi platform Ikodio Bengkel")
      .setVersion("0.1.0")
      .addBearerAuth()
      .build();
    const spek = SwaggerModule.createDocument(app, dokumen);
    SwaggerModule.setup("docs", app, spek);
  }

  await app.listen(port);
  Logger.log(`API berjalan di http://localhost:${port}/api/v1`, "Bootstrap");
}

jalankan().catch((err) => {
  Logger.error("Gagal menjalankan aplikasi", err, "Bootstrap");
  process.exit(1);
});
