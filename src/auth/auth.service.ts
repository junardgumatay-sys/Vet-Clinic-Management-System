import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UsersService } from '../modules/users/users.service';
import { User } from '../modules/users/entities/user.entity';
import { Owner } from '../modules/owners/entities/owner.entity';
import { Admin } from '../modules/admins/entities/admin.entity';
import { Veterinarian } from '../modules/veterinarians/entities/veterinarian.entity';
import { Receptionist } from '../modules/receptionists/entities/receptionist.entity';
import { RegisterDto } from './dto/register.dto';
import { Specialty } from '../modules/specialties/entities/specialty.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
    private readonly dummyPasswordHash = bcrypt.hashSync(
      randomBytes(32).toString('hex'),
      10,
    );

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.role !== 'Owner') {
      throw new BadRequestException('Public registration is limited to Owner accounts');
    }

    return this.createAccount(dto);
  }

  async registerStaff(dto: RegisterDto) {
    if (dto.role === 'Owner') {
      throw new BadRequestException('Staff registration requires a staff role');
    }

    return this.createAccount(dto);
  }

  private async createAccount(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    let existing: User | undefined;
    try {
      existing = await this.usersService.findByEmail(email);
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        throw error;
      }
    }

    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const savedUser = await this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email,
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
          if (!dto.specialty_id) {
            throw new BadRequestException(
              'specialty_id is required for Veterinarian accounts',
            );
          }
          const specialty = await manager.findOne(Specialty, {
            where: { specialty_id: dto.specialty_id },
          });
          if (!specialty) {
            throw new NotFoundException(
              `Specialty with ID "${dto.specialty_id}" not found`,
            );
          }
          const vet = manager.create(Veterinarian, {
            user_id: createdUser.user_id,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
            license_number: dto.license_number,
            specialty_id: dto.specialty_id,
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
      user = await this.usersService.findByEmail(email.trim().toLowerCase());
    } catch (error) {
      if (error instanceof NotFoundException) {
        await bcrypt.compare(pass, this.dummyPasswordHash);
        throw new UnauthorizedException('Invalid credentials');
      }
      throw error;
    }

    if (!(await bcrypt.compare(pass, user.password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Account is deactivated');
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
    const user = await this.usersService.findOne(userId);
    const profile = await this.findRoleProfile(user.role, userId);

    return {
      user: {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      profile,
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    if (dto.address !== undefined && !(await this.isOwner(userId))) {
      throw new BadRequestException('Only Owner profiles can update an address');
    }

    const changingPassword =
      dto.current_password !== undefined || dto.new_password !== undefined;
    if (changingPassword && (!dto.current_password || !dto.new_password)) {
      throw new BadRequestException(
        'current_password and new_password are both required to change a password',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const user = await manager.findOne(User, {
        where: { user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user) {
        throw new NotFoundException(`User with ID "${userId}" not found`);
      }

      if (dto.email !== undefined) {
        const normalizedEmail = dto.email.trim().toLowerCase();
        const conflictingUser = await manager
          .getRepository(User)
          .createQueryBuilder('user')
          .where('LOWER(user.email) = LOWER(:email)', {
            email: normalizedEmail,
          })
          .andWhere('user.user_id != :userId', { userId })
          .getOne();
        if (conflictingUser) {
          throw new ConflictException('Email is already registered');
        }
        user.email = normalizedEmail;
      }

      if (changingPassword) {
        if (!(await bcrypt.compare(dto.current_password!, user.password_hash))) {
          throw new UnauthorizedException('Current password is incorrect');
        }
        user.password_hash = await bcrypt.hash(dto.new_password!, 10);
      }
      await manager.save(user);

      const role = user.role.toLowerCase();
      const profileFields = {
        ...(dto.first_name !== undefined && { first_name: dto.first_name }),
        ...(dto.last_name !== undefined && { last_name: dto.last_name }),
        ...(dto.phone_number !== undefined && { phone_number: dto.phone_number }),
      };

      if (role === 'owner') {
        const profile = await manager.findOne(Owner, {
          where: { user_id: userId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!profile) {
          throw new NotFoundException('Owner profile was not found');
        }
        Object.assign(profile, profileFields);
        if (dto.address !== undefined) {
          profile.address = dto.address;
        }
        await manager.save(profile);
      } else if (role === 'admin') {
        await this.updateStaffProfile(manager, Admin, userId, profileFields);
      } else if (role === 'veterinarian') {
        await this.updateStaffProfile(
          manager,
          Veterinarian,
          userId,
          profileFields,
        );
      } else if (role === 'receptionist') {
        await this.updateStaffProfile(
          manager,
          Receptionist,
          userId,
          profileFields,
        );
      } else {
        throw new BadRequestException(`Unsupported account role "${user.role}"`);
      }
    });

    return this.getProfile(userId);
  }

  private async isOwner(userId: string) {
    const user = await this.usersService.findOne(userId);
    return user.role.toLowerCase() === 'owner';
  }

  private async findRoleProfile(roleName: string, userId: string) {
    const role = roleName.toLowerCase();
    if (role === 'owner') {
      return this.dataSource.getRepository(Owner).findOneBy({ user_id: userId });
    }
    if (role === 'admin') {
      return this.dataSource.getRepository(Admin).findOneBy({ user_id: userId });
    }
    if (role === 'veterinarian') {
      return this.dataSource.getRepository(Veterinarian).findOne({
        where: { user_id: userId },
        relations: { specialty: true },
      });
    }
    if (role === 'receptionist') {
      return this.dataSource
        .getRepository(Receptionist)
        .findOneBy({ user_id: userId });
    }
    throw new BadRequestException(`Unsupported account role "${roleName}"`);
  }

  private async updateStaffProfile<T extends Admin | Veterinarian | Receptionist>(
    manager: import('typeorm').EntityManager,
    entity: new () => T,
    userId: string,
    fields: Partial<Pick<T, 'first_name' | 'last_name' | 'phone_number'>>,
  ) {
    const profile = await manager.findOne(entity, {
      where: { user_id: userId } as import('typeorm').FindOptionsWhere<T>,
      lock: { mode: 'pessimistic_write' },
    });
    if (!profile) {
      throw new NotFoundException('Staff profile was not found');
    }
    Object.assign(profile, fields);
    await manager.save(profile);
  }
}