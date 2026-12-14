import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import { PrescriptionDetailsService } from './prescription_details.service';
import { PrescriptionDetail } from './entities/prescription_detail.entity';

describe('PrescriptionDetailsService', () => {
  let service: PrescriptionDetailsService;
  const medicine = {
    medicine_id: 'medicine-id',
    name: 'Medicine',
    unit_price: 27.5,
    stock_quantity: 10,
  };
  const manager = {
    findOne: jest.fn(),
    create: jest.fn((_entity, values) => ({ ...values })),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };
  const dataSource = {
    transaction: jest.fn((callback) => callback(manager)),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    medicine.stock_quantity = 10;
    manager.findOne.mockResolvedValue(medicine);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrescriptionDetailsService,
        { provide: getRepositoryToken(PrescriptionDetail), useValue: {} },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<PrescriptionDetailsService>(PrescriptionDetailsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('decreases medicine stock when a prescription detail is created', async () => {
    await service.create({
      prescription_id: 'prescription-id',
      medicine_id: medicine.medicine_id,
      dosage: 'once daily',
      quantity: 3,
    });

    expect(medicine.stock_quantity).toBe(7);
    expect(manager.save).toHaveBeenCalledWith(medicine);
    expect(manager.create).toHaveBeenCalledWith(
      PrescriptionDetail,
      expect.objectContaining({ unit_price: 27.5 }),
    );
  });

  it('rejects prescription details that exceed available stock', async () => {
    await expect(
      service.create({
        prescription_id: 'prescription-id',
        medicine_id: medicine.medicine_id,
        dosage: 'once daily',
        quantity: 11,
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(medicine.stock_quantity).toBe(10);
    expect(manager.save).not.toHaveBeenCalled();
  });
});
