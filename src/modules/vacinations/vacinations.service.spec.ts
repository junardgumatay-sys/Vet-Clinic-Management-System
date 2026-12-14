import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VaccinationsService } from './vacinations.service';
import { Vaccination } from './entities/vacination.entity';

describe('VaccinationsService', () => {
  let service: VaccinationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VaccinationsService, { provide: getRepositoryToken(Vaccination), useValue: {} }],
    }).compile();

    service = module.get<VaccinationsService>(VaccinationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
