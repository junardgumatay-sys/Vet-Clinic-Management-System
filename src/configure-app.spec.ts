import { INestApplication } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { configureApp } from './configure-app';

describe('configureApp', () => {
  it('keeps localhost frontend origins allowed in development with FRONTEND_URL set', () => {
    const previousFrontendUrl = process.env.FRONTEND_URL;
    process.env.FRONTEND_URL = 'https://your-frontend-domain.com';
    const app = {
      enableCors: jest.fn(),
      setGlobalPrefix: jest.fn(),
      useGlobalPipes: jest.fn(),
      useGlobalFilters: jest.fn(),
      useGlobalInterceptors: jest.fn(),
      get: jest.fn(),
    } as unknown as INestApplication;
    const createDocument = jest
      .spyOn(SwaggerModule, 'createDocument')
      .mockReturnValue({} as ReturnType<typeof SwaggerModule.createDocument>);
    const setup = jest.spyOn(SwaggerModule, 'setup').mockImplementation();

    try {
      configureApp(app, { isProduction: false });

      expect(app.enableCors).toHaveBeenCalledWith(expect.objectContaining({
        origin: [
          'http://localhost:5173',
          'http://localhost:3001',
          'https://your-frontend-domain.com',
        ],
      }));
    } finally {
      if (previousFrontendUrl === undefined) {
        delete process.env.FRONTEND_URL;
      } else {
        process.env.FRONTEND_URL = previousFrontendUrl;
      }
      createDocument.mockRestore();
      setup.mockRestore();
    }
  });
});