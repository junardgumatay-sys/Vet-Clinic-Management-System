import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PaymentsService } from './payments.service';
import { Payment } from './entities/payment.entity';
import { PrescriptionDetail } from '../prescription_details/entities/prescription_detail.entity';

describe('PaymentsService', () => {
  let service: PaymentsService;
  const queryBuilder = {
    innerJoin: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({ amount: '45.50' }),
  };
  const manager = {
    createQueryBuilder: jest.fn(() => queryBuilder),
    create: jest.fn((_entity, values) => values),
    save: jest.fn((value) => value),
  };
  const paymentRepository = { findAndCount: jest.fn().mockResolvedValue([[], 0]) };
  const dataSource = { transaction: jest.fn((callback) => callback(manager)) };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: getRepositoryToken(Payment), useValue: paymentRepository },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('derives payment amount from prescription detail prices', async () => {
    await service.create({
      appointment_id: 'appointment-id',
      payment_status_id: 'status-id',
      payment_method_id: 'method-id',
    });

    expect(manager.createQueryBuilder).toHaveBeenCalledWith(PrescriptionDetail, 'detail');
    expect(manager.create).toHaveBeenCalledWith(Payment, expect.objectContaining({ amount: 45.5 }));
  });

  it('paginates payment list queries', async () => {
    await service.findAll({ page: 3, limit: 10 });
    expect(paymentRepository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: 10 }),
    );
  });
});
