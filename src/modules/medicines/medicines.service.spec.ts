import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MedicinesService } from './medicines.service';
import { Medicine } from './entities/medicine.entity';
import { ConflictException } from '@nestjs/common';

describe('MedicinesService', () => {
  let service: MedicinesService;
  const medicine = { medicine_id: 'medicine-id', stock_quantity: 8 };
  const manager = {
    findOne: jest.fn(),
    save: jest.fn((value) => value),
  };
  const dataSource = { transaction: jest.fn((callback) => callback(manager)) };

  beforeEach(async () => {
    jest.clearAllMocks();
    medicine.stock_quantity = 8;
    manager.findOne.mockResolvedValue(medicine);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MedicinesService,
        { provide: getRepositoryToken(Medicine), useValue: {} },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<MedicinesService>(MedicinesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('applies stock adjustments under a pessimistic row lock', async () => {
    await service.update('medicine-id', { stock_adjustment: 4 });

    expect(manager.findOne).toHaveBeenCalledWith(Medicine, expect.objectContaining({
      where: { medicine_id: 'medicine-id' },
      lock: { mode: 'pessimistic_write' },
    }));
    expect(medicine.stock_quantity).toBe(12);
  });

  it('rejects adjustments that would make stock negative', async () => {
    await expect(service.update('medicine-id', { stock_adjustment: -9 }))
      .rejects.toBeInstanceOf(ConflictException);
  });
});
