import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBreedDto } from './dto/create-breed.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Breed } from './entities/breed.entity';
import { Repository } from 'typeorm';
import { UpdateBreedDto } from './dto/update-breed.dto';

@Injectable()
export class BreedsService {
  constructor(
    @InjectRepository(Breed)
    private readonly breedRepo: Repository<Breed>, 
  ) {}

  create(createBreedDto: CreateBreedDto) {
    const breed = this.breedRepo.create(createBreedDto)
    return this.breedRepo.save(breed);
  }

  findAll() {
    return this.breedRepo.find({
      relations: {
        species: true,
      },
    });
  }

  async findOne(id: string) {
    const breed = await this.breedRepo.findOne({
      where: { breed_id: id },
      relations: { species: true },
    });
    if (!breed) throw new NotFoundException(`Breed with ID "${id}" not found`);
    return breed;
  }

  async update(id: string, dto: UpdateBreedDto) {
    const breed = await this.findOne(id);
    Object.assign(breed, dto);
    return this.breedRepo.save(breed);
  }

  async remove(id: string) {
    const breed = await this.findOne(id);
    return this.breedRepo.remove(breed);
  }
}
