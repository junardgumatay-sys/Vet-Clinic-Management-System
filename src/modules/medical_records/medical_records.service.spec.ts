import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MedicalRecordsService } from './medical_records.service';
import { MedicalRecord } from './entities/medical_record.entity';

describe('MedicalRecordsService', () => {
  let service: MedicalRecordsService;
  const medicalRecordsRepo = {
    findAndCount: jest.fn().mockResolvedValue([[], 0]),
    findOne: jest.fn(),
  };
  const manager = {
    findOne: jest.fn(),
    create: jest.fn((_entity, values) => values),
    save: jest.fn((record) => record),
  };
  const dataSource = { transaction: jest.fn((callback) => callback(manager)) };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MedicalRecordsService,
        { provide: getRepositoryToken(MedicalRecord), useValue: medicalRecordsRepo },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<MedicalRecordsService>(MedicalRecordsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('filters medical records to pets owned by the authenticated user', async () => {
    await service.findAll({ page: 2, limit: 5 }, 'owner-user-id');

    expect(medicalRecordsRepo.findAndCount).toHaveBeenCalledWith(expect.objectContaining({
      where: { pet: { owner: { user_id: 'owner-user-id' } } },
      skip: 5,
      take: 5,
    }));
  });

  it('derives pet, vet, and visit date from the appointment', async () => {
    const appointmentDate = new Date('2026-12-15T10:00:00.000Z');
    manager.findOne.mockResolvedValue({
      appointment_id: 'appointment-id',
      pet_id: 'appointment-pet-id',
      vet_id: 'appointment-vet-id',
      appointment_date: appointmentDate,
    });

    await service.create({
      appointment_id: 'appointment-id',
      diagnosis: 'Healthy',
    } as any);

    expect(manager.create).toHaveBeenCalledWith(MedicalRecord, expect.objectContaining({
      appointment_id: 'appointment-id',
      pet_id: 'appointment-pet-id',
      vet_id: 'appointment-vet-id',
      visit_date: appointmentDate,
    }));
  });
});
