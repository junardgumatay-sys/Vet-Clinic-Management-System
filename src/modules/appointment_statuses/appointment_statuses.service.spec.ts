import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppointmentStatusesService } from './appointment_statuses.service';
import { AppointmentStatus } from './entities/appointment_status.entity';

describe('AppointmentStatusesService', () => {
  let service: AppointmentStatusesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppointmentStatusesService, { provide: getRepositoryToken(AppointmentStatus), useValue: {} }],
    }).compile();

    service = module.get<AppointmentStatusesService>(AppointmentStatusesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
