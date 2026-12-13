import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../modules/users/users.service';
import { User } from '../modules/users/entities/user.entity';
import { Owner } from '../modules/owners/entities/owner.entity';
import { Admin } from '../modules/admins/entities/admin.entity';
import { Veterinarian } from '../modules/veterinarians/entities/veterinarian.entity';
import { Receptionist } from '../modules/receptionists/entities/receptionist.entity';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService
      .findByEmail(dto.email)
      .catch(() => null);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const savedUser = await this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: dto.email,
        password_hash: hashedPassword,
        role: dto.role,
        is_active: true,
      });
      const createdUser = await manager.save(user);

      switch (dto.role) {
        case 'Owner': {
          const owner = manager.create(Owner, {
            user_id: createdUser.user_id,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
            address: dto.address,
          });
          await manager.save(owner);
          break;
        }
        case 'Admin': {
          const admin = manager.create(Admin, {
            user_id: createdUser.user_id,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
          });
          await manager.save(admin);
          break;
        }
        case 'Veterinarian': {
          const vet = manager.create(Veterinarian, {
            user_id: createdUser.user_id,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
            license_number: dto.license_number,
            specialization: dto.specialization,
          });
          await manager.save(vet);
          break;
        }
        case 'Receptionist': {
          const receptionist = manager.create(Receptionist, {
            user_id: createdUser.user_id,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
          });
          await manager.save(receptionist);
          break;
        }
      }

      return createdUser;
    });

    const payload = {
      sub: savedUser.user_id,
      email: savedUser.email,
      role: savedUser.role,
    };

    return {
      message: 'Account registered successfully',
      access_token: await this.jwtService.signAsync(payload),
      user: {
        user_id: savedUser.user_id,
        email: savedUser.email,
        role: savedUser.role,
      },
    };
  }

  async login(email: string, pass: string) {
    let user;
    try {
      user = await this.usersService.findByEmail(email);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new UnauthorizedException('Invalid credentials');
      }
      throw error;
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Account is deactivated');
    }

    if (!(await bcrypt.compare(pass, user.password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.user_id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async getProfile(userId: string) {
    return this.usersService.findProfileById(userId);
  }
}