import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VeterinariansService } from './veterinarians.service';
import { Veterinarian } from './entities/veterinarian.entity';

describe('VeterinariansService', () => {
  let service: VeterinariansService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VeterinariansService, { provide: getRepositoryToken(Veterinarian), useValue: {} }],
    }).compile();

    service = module.get<VeterinariansService>(VeterinariansService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
