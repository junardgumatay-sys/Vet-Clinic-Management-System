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
  const dataSource = { transaction: jest.fn() };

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
});
