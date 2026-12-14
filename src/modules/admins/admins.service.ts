import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Admin } from './entities/admin.entity';
import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UpdateAdminDto } from './dto/update-admin.dto';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepo: Repository<Admin>,
    private readonly dataSource: DataSource,
  ){}

  create(createAdminDto: CreateAdminDto) {
    const admin = this.adminRepo.create(createAdminDto)
    return this.adminRepo.save(admin);
  }

  findAll() {
    return this.adminRepo.find({
      relations: {
        user: true
      }
    });
  }

  async findOne(id: string) {
    const admin = await this.adminRepo.findOne({ where: { admin_id: id }, relations: { user: true } });
    if (!admin) throw new NotFoundException(`Admin with ID "${id}" not found`);
    return admin;
  }

  async update(id: string, dto: UpdateAdminDto) {
    const admin = await this.findOne(id);
    Object.assign(admin, dto);
    return this.adminRepo.save(admin);
  }

  async remove(id: string) {
    const admin = await this.findOne(id);
    await this.dataSource.getRepository(User).update({ user_id: admin.user_id }, { is_active: false });
    return { admin_id: admin.admin_id, user_id: admin.user_id, is_active: false };
  }
}
