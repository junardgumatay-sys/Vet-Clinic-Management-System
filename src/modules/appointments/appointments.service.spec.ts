import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';
import { AppointmentStatus } from '../appointment_statuses/entities/appointment_status.entity';
import { Pet } from '../pets/entities/pet.entity';
import { Veterinarian } from '../veterinarians/entities/veterinarian.entity';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  const queryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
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
    manager.findOne.mockImplementation(async (entity) => {
      if (entity === AppointmentStatus) return { name: 'Scheduled' };
      if (entity === Pet) return { pet_id: 'pet-id', is_active: true };
      if (entity === Veterinarian) return { vet_id: 'vet-id' };
      return { appointment_id: 'appointment-id', appointment_status_id: 'scheduled-id' };
    });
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

  it('filters appointment lists to pets owned by the authenticated user', async () => {
    await service.findAll({}, 'owner-user-id');

    expect(appointmentsRepo.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { pet: { owner: { user_id: 'owner-user-id' } } },
      }),
    );
  });

  it('rejects appointment creation for another owner\'s pet', async () => {
    manager.findOne.mockResolvedValueOnce(null);

    await expect(service.create({
      pet_id: 'foreign-pet-id',
      vet_id: 'vet-id',
      appointment_status_id: 'status-id',
      appointment_date: '2026-12-15T10:00:00.000Z',
      reason: 'Owner booking',
    }, 'owner-user-id')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects owner-created appointments with a non-scheduled status', async () => {
    manager.findOne
      .mockResolvedValueOnce({ pet_id: 'pet-id', is_active: true })
      .mockResolvedValueOnce({ name: 'Completed' });

    await expect(service.create({
      pet_id: 'pet-id',
      vet_id: 'vet-id',
      appointment_status_id: 'completed-status-id',
      appointment_date: '2026-12-15T10:00:00.000Z',
      reason: 'Invalid status test',
    }, 'owner-user-id')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects overlapping appointments within the 30-minute slot', async () => {
    queryBuilder.getOne.mockResolvedValue({ appointment_id: 'existing-id' });

    await expect(
      service.create({
        pet_id: 'pet-id',
        vet_id: 'vet-id',
        appointment_status_id: 'status-id',
        appointment_date: '2026-12-15T10:01:00.000Z',
        reason: 'Overlap test',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
