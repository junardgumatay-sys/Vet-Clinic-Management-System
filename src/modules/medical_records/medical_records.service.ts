import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMedicalRecordDto } from './dto/create-medical_record.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MedicalRecord } from './entities/medical_record.entity';
import { Repository } from 'typeorm';
import { UpdateMedicalRecordDto } from './dto/update-medical_record.dto';
import { DataSource } from 'typeorm';
import { Appointment } from '../appointments/entities/appointment.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class MedicalRecordsService {
  constructor(
    @InjectRepository(MedicalRecord)
    private readonly medicalRecordsRepo: Repository<MedicalRecord>,
    private readonly dataSource: DataSource,
  ){}

  create(createMedicalRecordDto: CreateMedicalRecordDto) {
    return this.dataSource.transaction(async (manager) => {
      const appointment = await manager.findOne(Appointment, {
        where: { appointment_id: createMedicalRecordDto.appointment_id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!appointment) {
        throw new NotFoundException(`Appointment with ID "${createMedicalRecordDto.appointment_id}" not found`);
      }
      const medicalRecord = manager.create(MedicalRecord, {
        appointment_id: createMedicalRecordDto.appointment_id,
        pet_id: appointment.pet_id,
        vet_id: appointment.vet_id,
        visit_date: appointment.appointment_date,
        diagnosis: createMedicalRecordDto.diagnosis,
        treatment_plan: createMedicalRecordDto.treatment_plan,
      });
      return manager.save(medicalRecord);
    });
  }

  async findAll(query: PaginationDto = new PaginationDto(), ownerUserId?: string) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    const [data, total] = await this.medicalRecordsRepo.findAndCount({
      where: ownerUserId ? { pet: { owner: { user_id: ownerUserId } } } : {},
      skip: (page - 1) * limit,
      take: limit,
      relations : {
        pet: {
          owner: true,
          breed: true
        },
        vet: {
          user: true,
          specialty: true
        },
        appointment : {
          pet: true,
          vet: true,
          appointmentStatus: true
        }
      }
    });
    return { data, meta: { total, page, limit, lastPage: Math.ceil(total / limit) } };
  }

  async findOne(id: string, ownerUserId?: string) {
    const medicalRecord = await this.medicalRecordsRepo.findOne({
      where: {
        record_id: id,
        ...(ownerUserId && { pet: { owner: { user_id: ownerUserId } } }),
      },
      relations: {
        pet: {
          owner: true,
          breed: true
        },
        vet: {
          user: true,
          specialty: true
        },
        appointment : {
          pet: true,
          vet: true,
          appointmentStatus: true
        }
      }
    });
    if (!medicalRecord) {
      throw new NotFoundException(`Medical Record with ID "${id}" not found`);
    }
    return medicalRecord;
  }

  async update(id: string, updateMedicalRecordDto: UpdateMedicalRecordDto) {
    const medicalRecord = await this.findOne(id);
    Object.assign(medicalRecord, updateMedicalRecordDto);
    return this.medicalRecordsRepo.save(medicalRecord);
  }

  async remove(id: string) {
    const medicalRecord = await this.findOne(id);
    return this.medicalRecordsRepo.softRemove(medicalRecord);
  }

}
