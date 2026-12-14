import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Medicine } from './entities/medicine.entity'
import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(
    @InjectRepository(Medicine)
    private readonly medecineRepo: Repository<Medicine>,
    private readonly dataSource: DataSource,
  ) {}

  create(createMedicineDto: CreateMedicineDto) {
    const medicine = this.medecineRepo.create(createMedicineDto)
    return this.medecineRepo.save(medicine);
  }

  findAll() {
    return this.medecineRepo.find();
  }
  
  async findOne(id: string) {
    const medicine = await this.medecineRepo.findOne({
      where: { medicine_id: id },
    });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID "${id}" not found`);
    }
    return medicine;
  }

  async update(id: string, updateMedicineDto: UpdateMedicineDto) {
    return this.dataSource.transaction(async (manager) => {
      const medicine = await manager.findOne(Medicine, {
        where: { medicine_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!medicine) {
        throw new NotFoundException(`Medicine with ID "${id}" not found`);
      }
      const { stock_adjustment, ...fields } = updateMedicineDto;
      Object.assign(medicine, fields);
      if (stock_adjustment !== undefined) {
        const nextStock = medicine.stock_quantity + stock_adjustment;
        if (nextStock < 0) {
          throw new ConflictException('Stock adjustment would make inventory negative');
        }
        medicine.stock_quantity = nextStock;
      }
      return manager.save(medicine);
    });
  }

  async remove(id: string) {
    const medicine = await this.findOne(id);
    return this.medecineRepo.remove(medicine);
  }
}
