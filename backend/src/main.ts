import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { FiltroExcepciones } from './shared/filters/filtro-excepciones';

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

BigInt.prototype.toJSON = function toJSON() {
  return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.setGlobalPrefix('api/v1');
  app.use(helmet({ contentSecurityPolicy: false, frameguard: { action: 'deny' } }));
  app.use(cookieParser());
  app.enableCors({
    origin: config.get<string>('FRONTEND_ORIGIN')?.split(',').map((item) => item.trim()),
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'Authorization'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new FiltroExcepciones());
  if (config.get<string>('SWAGGER_ENABLED') !== 'false') {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('UPLA — Gestión de carga lectiva docente')
        .setDescription('API del sprint 1: autenticación, usuarios y catálogos académicos.')
        .setVersion('0.1.0')
        .addCookieAuth('upla_session')
        .build(),
    );
    SwaggerModule.setup('api/docs', app, document);
  }
  const port = Number(config.get('PORT') ?? 3000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
