import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Medicine } from '../medicines/entities/medicine.entity';
import { CreatePrescriptionDetailDto } from './dto/create-prescription_detail.dto';
import { UpdatePrescriptionDetailDto } from './dto/update-prescription_detail.dto';
import { PrescriptionDetail } from './entities/prescription_detail.entity';

@Injectable()
export class PrescriptionDetailsService {
  constructor(
    @InjectRepository(PrescriptionDetail)
    private readonly prescriptionDetailRepository: Repository<PrescriptionDetail>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createPrescriptionDetailDto: CreatePrescriptionDetailDto) {
    return this.dataSource.transaction(async (manager) => {
      const medicine = await this.findMedicine(
        manager,
        createPrescriptionDetailDto.medicine_id,
      );
      this.ensurePriceConfigured(medicine);
      this.ensureStockAvailable(medicine, createPrescriptionDetailDto.quantity);
      medicine.stock_quantity -= createPrescriptionDetailDto.quantity;
      await manager.save(medicine);

      const detail = manager.create(
        PrescriptionDetail,
        {
          prescription_id: createPrescriptionDetailDto.prescription_id,
          medicine_id: createPrescriptionDetailDto.medicine_id,
          dosage: createPrescriptionDetailDto.dosage,
          quantity: createPrescriptionDetailDto.quantity,
          unit_price: medicine.unit_price,
        },
      );
      return manager.save(detail);
    });
  }

  findAll() {
    return this.prescriptionDetailRepository.find({
      relations: {
        prescription: true,
        medicine: true,
      },
    });
  }

  async findOne(id: string) {
    const prescriptionDetail = await this.prescriptionDetailRepository.findOne({
      where: { detail_id: id },
      relations: {
        prescription: true,
        medicine: true,
      },
    });
    if (!prescriptionDetail) {
      throw new NotFoundException(`Prescription Detail with ID "${id}" not found`);
    }
    return prescriptionDetail;
  }

  async update(id: string, updatePrescriptionDetailDto: UpdatePrescriptionDetailDto) {
    return this.dataSource.transaction(async (manager) => {
      const detail = await manager.findOne(PrescriptionDetail, {
        where: { detail_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!detail) {
        throw new NotFoundException(`Prescription Detail with ID "${id}" not found`);
      }

      const nextMedicineId =
        updatePrescriptionDetailDto.medicine_id ?? detail.medicine_id;
      const nextQuantity = updatePrescriptionDetailDto.quantity ?? detail.quantity;
      const medicineIds = [...new Set([detail.medicine_id, nextMedicineId])].sort();
      const medicines = new Map<string, Medicine>();
      for (const medicineId of medicineIds) {
        medicines.set(medicineId, await this.findMedicine(manager, medicineId));
      }

      const previousMedicine = medicines.get(detail.medicine_id)!;
      const nextMedicine = medicines.get(nextMedicineId)!;
      this.ensurePriceConfigured(nextMedicine);

      if (detail.medicine_id === nextMedicineId) {
        const quantityIncrease = nextQuantity - detail.quantity;
        this.ensureStockAvailable(previousMedicine, quantityIncrease);
        previousMedicine.stock_quantity -= quantityIncrease;
        await manager.save(previousMedicine);
      } else {
        this.ensureStockAvailable(nextMedicine, nextQuantity);
        previousMedicine.stock_quantity += detail.quantity;
        nextMedicine.stock_quantity -= nextQuantity;
        await manager.save([previousMedicine, nextMedicine]);
      }

      Object.assign(detail, updatePrescriptionDetailDto);
      detail.unit_price = nextMedicine.unit_price;
      return manager.save(detail);
    });
  }

  async remove(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const detail = await manager.findOne(PrescriptionDetail, {
        where: { detail_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!detail) {
        throw new NotFoundException(`Prescription Detail with ID "${id}" not found`);
      }

      const medicine = await this.findMedicine(manager, detail.medicine_id);
      medicine.stock_quantity += detail.quantity;
      await manager.save(medicine);
      return manager.remove(detail);
    });
  }

  private async findMedicine(
    manager: EntityManager,
    medicineId: string,
  ): Promise<Medicine> {
    const medicine = await manager.findOne(Medicine, {
      where: { medicine_id: medicineId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID "${medicineId}" not found`);
    }
    return medicine;
  }

  private ensureStockAvailable(medicine: Medicine, quantity: number) {
    if (quantity > medicine.stock_quantity) {
      throw new ConflictException(
        `Insufficient stock for medicine "${medicine.name}"`,
      );
    }
  }

  private ensurePriceConfigured(medicine: Medicine) {
    if (medicine.unit_price === null || medicine.unit_price === undefined) {
      throw new ConflictException(`A unit price is not configured for medicine "${medicine.name}"`);
    }
  }
}
