import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {

  const app = await NestFactory.create(AppModule);

  const corsEnv =
    process.env.CORS_ORIGINS ||
    process.env.CORS_ORIGIN ||
    '';

  const allowedOrigins = (
    corsEnv
      ? corsEnv.split(',').map((origin) => origin.trim())
      : [
          'http://localhost:5000',
          'http://localhost:5001',
          'http://localhost:5173',
          'https://eco-estudacomigo.vercel.app',
          'https://www.estudacomigo.com',
          'https://estudacomigo.com',
        ]
  ).filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origem não permitida pelo CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token', 'Cookie'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 Main API Server running on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
