import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ReceptionistsService } from './receptionists.service';
import { Receptionist } from './entities/receptionist.entity';

describe('ReceptionistsService', () => {
  let service: ReceptionistsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReceptionistsService, { provide: getRepositoryToken(Receptionist), useValue: {} }, { provide: DataSource, useValue: {} }],
    }).compile();

    service = module.get<ReceptionistsService>(ReceptionistsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
