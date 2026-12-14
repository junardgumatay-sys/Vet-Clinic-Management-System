import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePetDto } from './dto/create-pet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Pet } from './entities/pet.entity';
import { Repository } from 'typeorm';
import { UpdatePetDto } from './dto/update-pet.dto';
import { Owner } from '../owners/entities/owner.entity';

@Injectable()
export class PetsService {
  constructor(
    @InjectRepository(Pet)
    private readonly petsRepo: Repository<Pet>,
    @InjectRepository(Owner)
    private readonly ownersRepo: Repository<Owner>,
  ){}

  async create(createPetDto: CreatePetDto, ownerUserId?: string) {
    let owner_id = createPetDto.owner_id;
    if (ownerUserId) {
      const owner = await this.ownersRepo.findOneBy({ user_id: ownerUserId });
      if (!owner) {
        throw new NotFoundException('Owner profile was not found');
      }
      owner_id = owner.owner_id;
    }
    const pet = this.petsRepo.create(createPetDto);
    pet.owner_id = owner_id;
    return this.petsRepo.save(pet);
  }

  findAll(ownerUserId?: string) {
    return this.petsRepo.find({
      where: ownerUserId ? { owner: { user_id: ownerUserId } } : {},
      relations: {
        owner: true,
        breed: {
          species: true
        }
      }
    });
  }

  async findOne(id: string, ownerUserId?: string) {
    const pet = await this.petsRepo.findOne({
      where: {
        pet_id: id,
        ...(ownerUserId && { owner: { user_id: ownerUserId } }),
      },
      relations: {
        owner: true,
        breed: {
          species: true
        }
      }
    });

    if (!pet) {
      throw new NotFoundException(`Pet with ID "${id}" not found`);
    }
    return pet;
  }

  async update(id: string, updatePetDto: UpdatePetDto, ownerUserId?: string) {
    const pet = await this.findOne(id, ownerUserId);
    const { owner_id, is_active, ...editableFields } = updatePetDto;
    if (ownerUserId && owner_id !== undefined && owner_id !== pet.owner_id) {
      throw new NotFoundException(`Pet with ID "${id}" not found`);
    }
    Object.assign(pet, editableFields);
    if (!ownerUserId && is_active !== undefined) {
      pet.is_active = is_active;
    }
    return this.petsRepo.save(pet);
  }

  async remove(id: string) {
    const pet = await this.findOne(id);
    pet.is_active = false;
    return this.petsRepo.save(pet);
  }
}
