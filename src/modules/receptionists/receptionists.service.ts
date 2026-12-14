import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReceptionistDto } from './dto/create-receptionist.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Receptionist } from './entities/receptionist.entity';
import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UpdateReceptionistDto } from './dto/update-receptionist.dto';

@Injectable()
export class ReceptionistsService {
  constructor(
    @InjectRepository(Receptionist)
    private readonly receptionistRepo: Repository<Receptionist>,
    private readonly dataSource: DataSource,
  ){}

  create(createReceptionistDto: CreateReceptionistDto) {
    const receptionist = this.receptionistRepo.create(createReceptionistDto)
    return this.receptionistRepo.save(receptionist);
  }

  findAll() {
    return this.receptionistRepo.find();
  }

  async findOne(id: string) {
    const receptionist = await this.receptionistRepo.findOne({ where: { receptionist_id: id }, relations: { user: true } });
    if (!receptionist) throw new NotFoundException(`Receptionist with ID "${id}" not found`);
    return receptionist;
  }

  async update(id: string, dto: UpdateReceptionistDto) {
    const receptionist = await this.findOne(id);
    Object.assign(receptionist, dto);
    return this.receptionistRepo.save(receptionist);
  }

  async remove(id: string) {
    const receptionist = await this.findOne(id);
    await this.dataSource.getRepository(User).update({ user_id: receptionist.user_id }, { is_active: false });
    return { receptionist_id: receptionist.receptionist_id, user_id: receptionist.user_id, is_active: false };
  }
}
