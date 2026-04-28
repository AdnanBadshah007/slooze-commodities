import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  const isProd = process.env.NODE_ENV === 'production';
  app.enableCors({
    // In dev, reflect the request Origin so localhost vs 127.0.0.1 and any port work.
    origin: isProd
      ? process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()) ?? [
          'http://localhost:3000',
        ]
      : true,
    credentials: true,
  });
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
}

void bootstrap();
