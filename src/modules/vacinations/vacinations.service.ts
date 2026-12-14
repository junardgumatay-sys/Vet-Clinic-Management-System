import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateVaccinationDto } from './dto/create-vacination.dto';
import { UpdateVaccinationDto } from './dto/update-vacination.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Vaccination } from './entities/vacination.entity';
import { Repository } from 'typeorm';

@Injectable()
export class VaccinationsService {
  constructor(
    @InjectRepository(Vaccination)
    private readonly vacinationsRepo: Repository<Vaccination>
  ){}

  create(createVaccinationDto: CreateVaccinationDto) {
    const vaccination = this.vacinationsRepo.create(createVaccinationDto)
    return this.vacinationsRepo.save(vaccination);
  }

  findAll() {
    return this.vacinationsRepo.find({
      relations: {
        pet: true
      }
    });
  }

  async findOne(id: string) {
    const vaccination = await this.vacinationsRepo.findOne({
      where: { vaccination_id: id },
      relations: {
        pet: true
      }
    });
    if (!vaccination) {
      throw new NotFoundException(`Vaccination with ID "${id}" not found`);
    }
    return vaccination;
  }

  async update(id: string, updateVaccinationDto: UpdateVaccinationDto) {
    const vaccination = await this.findOne(id);
    Object.assign(vaccination, updateVaccinationDto);
    return this.vacinationsRepo.save(vaccination);
  }

  async remove(id: string) {
    const vaccination = await this.findOne(id);
    return this.vacinationsRepo.softRemove(vaccination);
  }

}
