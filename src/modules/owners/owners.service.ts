import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Owner } from './entities/owner.entity';
import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UpdateOwnerDto } from './dto/update-owner.dto';

@Injectable()
export class OwnersService {
  constructor(
    @InjectRepository(Owner)
    private readonly ownerRepo: Repository<Owner>,
    private readonly dataSource: DataSource,
  ){}

  create(createOwnerDto: CreateOwnerDto) {
    const owner = this.ownerRepo.create(createOwnerDto)
    return this.ownerRepo.save(owner);
  }

  findAll() {
    return this.ownerRepo.find({
      relations: {
        user: true
      }
    });
  }

  async findOne(id: string) {
    const owner = await this.ownerRepo.findOne({ where: { owner_id: id }, relations: { user: true } });
    if (!owner) throw new NotFoundException(`Owner with ID "${id}" not found`);
    return owner;
  }

  async update(id: string, dto: UpdateOwnerDto) {
    const owner = await this.findOne(id);
    Object.assign(owner, dto);
    return this.ownerRepo.save(owner);
  }

  async remove(id: string) {
    const owner = await this.findOne(id);
    await this.dataSource.getRepository(User).update({ user_id: owner.user_id }, { is_active: false });
    return { owner_id: owner.owner_id, user_id: owner.user_id, is_active: false };
  }
}
