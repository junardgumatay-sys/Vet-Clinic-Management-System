import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('health', () => {
    it('returns a healthy status and timestamp', () => {
      expect(appController.healthCheck()).toEqual(
        expect.objectContaining({ status: 'ok', timestamp: expect.any(String) }),
      );
    });
  });
});
