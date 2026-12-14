import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VacinationsService } from './vacinations.service';
import { Vaccination } from './entities/vacination.entity';

describe('VacinationsService', () => {
  let service: VacinationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VacinationsService, { provide: getRepositoryToken(Vaccination), useValue: {} }],
    }).compile();

    service = module.get<VacinationsService>(VacinationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
