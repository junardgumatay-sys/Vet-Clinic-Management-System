import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MedicinesService } from './medicines.service';
import { Medicine } from './entities/medicine.entity';

describe('MedicinesService', () => {
  let service: MedicinesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MedicinesService, { provide: getRepositoryToken(Medicine), useValue: {} }, { provide: DataSource, useValue: {} }],
    }).compile();

    service = module.get<MedicinesService>(MedicinesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
