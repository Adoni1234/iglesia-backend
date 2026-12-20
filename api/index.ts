import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';

/**
 * Punto de entrada para Vercel (funciones serverless).
 * En local se sigue usando src/main.ts con `npm run start:dev`.
 *
 * La app Nest se crea una sola vez por instancia de la función (caché),
 * y cada petición entra por el adaptador de Express.
 */
let cachedExpress: any;

async function createServer() {
  const adapter = new ExpressAdapter();
  const app = await NestFactory.create(AppModule, adapter);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.init();
  return adapter.getInstance();
}

export default async function handler(req: any, res: any) {
  if (!cachedExpress) {
    cachedExpress = await createServer();
  }
  return cachedExpress(req, res);
}
