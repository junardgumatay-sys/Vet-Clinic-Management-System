import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { TypeOrmExceptionFilter } from './common/filters/typeorm-exception.filter';

export function configureApp(
  app: INestApplication,
  options: { isProduction?: boolean } = {},
) {
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';
  const configuredOrigins = process.env.FRONTEND_URL
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const localOrigins = ['http://localhost:5173', 'http://localhost:3001'];
  const allowedOrigins = isProduction
    ? configuredOrigins?.length
      ? configuredOrigins
      : false
    : [...new Set([...localOrigins, ...(configuredOrigins ?? [])])];

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: isProduction,
    }),
  );
  app.useGlobalFilters(new TypeOrmExceptionFilter());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Veterinary Clinic Management API')
      .setDescription(
        'API documentation for appointments, clinical records, prescriptions, and billing',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  }

  return app;
}