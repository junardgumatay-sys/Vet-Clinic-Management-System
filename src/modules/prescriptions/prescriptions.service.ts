import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Prescription } from './entities/prescription.entity';
import { DataSource, Repository } from 'typeorm';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { PrescriptionDetail } from '../prescription_details/entities/prescription_detail.entity';
import { Medicine } from '../medicines/entities/medicine.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription)
    private readonly prescriptionRepository: Repository<Prescription>,
    private readonly dataSource: DataSource,
  ) {}

  create(createPrescriptionDto: CreatePrescriptionDto) {
    const prescription = this.prescriptionRepository.create(createPrescriptionDto);
    return this.prescriptionRepository.save(prescription);
  }

  async findAll(query: PaginationDto = new PaginationDto()) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    const [data, total] = await this.prescriptionRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: {
        medicalRecord: {
          pet: true,
          vet: {
            user: true,
          },
        },
      },
    });
    return { data, meta: { total, page, limit, lastPage: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const prescription = await this.prescriptionRepository.findOne({
      where: { prescription_id: id },
      relations: {
        medicalRecord: {
          pet: true,
          vet: {
            user: true,
          },
        },
      },
    });
    if (!prescription) {
      throw new NotFoundException(`Prescription with ID "${id}" not found`);
    }
    return prescription;
  }

  async update(id: string, updatePrescriptionDto: UpdatePrescriptionDto) {
    const prescription = await this.findOne(id);
    Object.assign(prescription, updatePrescriptionDto);
    return this.prescriptionRepository.save(prescription);
  }

  async remove(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const prescription = await manager.findOne(Prescription, {
        where: { prescription_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!prescription) {
        throw new NotFoundException(`Prescription with ID "${id}" not found`);
      }

      const details = await manager.find(PrescriptionDetail, {
        where: { prescription_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      const quantitiesByMedicine = new Map<string, number>();
      for (const detail of details) {
        quantitiesByMedicine.set(
          detail.medicine_id,
          (quantitiesByMedicine.get(detail.medicine_id) ?? 0) + detail.quantity,
        );
      }

      for (const [medicineId, quantity] of [...quantitiesByMedicine].sort(
        ([left], [right]) => left.localeCompare(right),
      )) {
        const medicine = await manager.findOne(Medicine, {
          where: { medicine_id: medicineId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!medicine) {
          throw new NotFoundException(`Medicine with ID "${medicineId}" not found`);
        }
        medicine.stock_quantity += quantity;
        await manager.save(medicine);
      }

      return manager.remove(prescription);
    });
  }

}