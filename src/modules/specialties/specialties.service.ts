import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSpecialtyDto } from './dto/create-specialty.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Specialty } from './entities/specialty.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SpecialtiesService {
  constructor(
    @InjectRepository(Specialty)
    private readonly specialtiesRepo: Repository<Specialty>,
  ) {}

  create(createSpecialtyDto: CreateSpecialtyDto) {
    const specialty = this.specialtiesRepo.create(createSpecialtyDto);
    return this.specialtiesRepo.save(specialty);
  }

  findAll() {
    return this.specialtiesRepo.find();
  }

  findOne(id: string) {
    return this.specialtiesRepo.findOne({ where: { specialty_id: id } });
  }

  async remove(id: string) {
    const specialty = await this.findOne(id);
    if (!specialty) {
      throw new NotFoundException(`Specialty with id ${id} not found`);
    }
    specialty.isactive = false;
    return this.specialtiesRepo.save(specialty);
  }
}
