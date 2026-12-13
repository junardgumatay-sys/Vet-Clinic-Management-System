import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>
  ){}

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.userRepo.create({
      email: createUserDto.email.trim().toLowerCase(),
      password_hash: hashedPassword,
      role: createUserDto.role
    });
    return this.userRepo.save(user);
  }

  findAll() {
    return this.userRepo.find();
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOneBy({ user_id: id });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
    return user;
  }

  async findByEmail(email: string) {
    const user = await this.userRepo
      .createQueryBuilder('user')
      .where('LOWER(user.email) = LOWER(:email)', { email: email.trim() })
      .getOne();
    if (!user) {
      throw new NotFoundException(`User with email "${email}" not found`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (updateUserDto.email !== undefined) {
      user.email = updateUserDto.email.trim().toLowerCase();
    }
    if (updateUserDto.role !== undefined) {
      user.role = updateUserDto.role;
    }
    if (updateUserDto.password !== undefined) {
      user.password_hash = await bcrypt.hash(updateUserDto.password, 10);
    }
    return this.userRepo.save(user);
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    user.is_active = false;
    user.refresh_token_hash = null;
    await this.userRepo.save(user);

    return {
      message: 'User account deactivated successfully',
      user_id: user.user_id,
    };
  }

  async findProfileById(userId: string) {
    return this.findOne(userId);
  }

}
