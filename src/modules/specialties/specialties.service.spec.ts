import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SpecialtiesService } from './specialties.service';
import { Specialty } from './entities/specialty.entity';

describe('SpecialtiesService', () => {
  let service: SpecialtiesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SpecialtiesService, { provide: getRepositoryToken(Specialty), useValue: {} }],
    }).compile();

    service = module.get<SpecialtiesService>(SpecialtiesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
