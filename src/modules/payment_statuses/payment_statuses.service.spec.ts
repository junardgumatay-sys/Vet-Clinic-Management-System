import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaymentStatusesService } from './payment_statuses.service';
import { PaymentStatus } from './entities/payment_status.entity';

describe('PaymentStatusesService', () => {
  let service: PaymentStatusesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymentStatusesService, { provide: getRepositoryToken(PaymentStatus), useValue: {} }],
    }).compile();

    service = module.get<PaymentStatusesService>(PaymentStatusesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
