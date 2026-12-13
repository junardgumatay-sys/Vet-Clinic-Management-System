import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  const queryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
  };
  const manager = {
    findOne: jest.fn(),
    getRepository: jest.fn(() => ({
      createQueryBuilder: jest.fn(() => queryBuilder),
    })),
    create: jest.fn((_entity, values) => values),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };
  const appointmentsRepo = {
    findAndCount: jest.fn(),
  };
  const dataSource = {
    transaction: jest.fn((callback) => callback(manager)),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    manager.findOne.mockResolvedValue({ vet_id: 'vet-id' });
    queryBuilder.getOne.mockResolvedValue(null);
    appointmentsRepo.findAndCount.mockResolvedValue([[], 0]);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: getRepositoryToken(Appointment), useValue: appointmentsRepo },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('passes page and limit through to the repository', async () => {
    await service.findAll({ page: 2, limit: 5 });

    expect(appointmentsRepo.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 5, take: 5 }),
    );
  });

  it('rejects overlapping appointments within the 30-minute slot', async () => {
    queryBuilder.getOne.mockResolvedValue({ appointment_id: 'existing-id' });

    await expect(
      service.create({
        pet_id: 'pet-id',
        vet_id: 'vet-id',
        appointment_status_id: 'status-id',
        appointment_date: '2026-12-15T10:01:00.000Z',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
