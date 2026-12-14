import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BreedsService } from './breeds.service';
import { Breed } from './entities/breed.entity';

describe('BreedsService', () => {
  let service: BreedsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BreedsService, { provide: getRepositoryToken(Breed), useValue: {} }],
    }).compile();

    service = module.get<BreedsService>(BreedsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
