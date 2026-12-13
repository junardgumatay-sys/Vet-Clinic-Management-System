import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { validate } from 'class-validator';
import { UsersService } from '../modules/users/users.service';
import { User } from '../modules/users/entities/user.entity';
import { Veterinarian } from '../modules/veterinarians/entities/veterinarian.entity';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

describe('AuthService', () => {
  let service: AuthService;
  const usersService = {
    findByEmail: jest.fn(),
    findProfileById: jest.fn(),
    findOne: jest.fn(),
  };
  const jwtService = {
    signAsync: jest.fn().mockResolvedValue('token'),
  };
  const manager = {
    create: jest.fn((entity, values) => ({
      ...values,
      ...(entity === User ? { user_id: 'user-id' } : {}),
    })),
    findOne: jest.fn(),
    getRepository: jest.fn(() => ({
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      })),
    })),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };
  const dataSource = {
    transaction: jest.fn((callback) => callback(manager)),
    getRepository: jest.fn(() => ({
      findOneBy: jest.fn().mockResolvedValue({
        owner_id: 'owner-id',
        user_id: 'user-id',
        first_name: 'Owner',
        last_name: 'One',
        phone_number: '09171234567',
      }),
      findOne: jest.fn().mockResolvedValue(null),
    })),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    usersService.findByEmail.mockRejectedValue(
      new NotFoundException('User not found'),
    );
    usersService.findOne.mockResolvedValue({
      user_id: 'user-id',
      email: 'owner@example.com',
      role: 'Owner',
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
      password_hash: 'secret-hash',
    });
    manager.findOne.mockResolvedValue({ specialty_id: 'specialty-id' });
    dataSource.getRepository.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('rejects public registration for staff roles', async () => {
    await expect(
      service.register({ role: 'Admin' } as RegisterDto),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('validates required and maximum phone number length', async () => {
    const registration = {
      email: 'owner@example.com',
      password: 'strong-password',
      role: 'Owner',
      first_name: 'Owner',
      last_name: 'One',
    };
    const missingPhoneErrors = await validate(
      Object.assign(new RegisterDto(), registration),
    );
    const longPhoneErrors = await validate(
      Object.assign(new RegisterDto(), {
        ...registration,
        phone_number: '1'.repeat(21),
      }),
    );

    expect(missingPhoneErrors.some((error) => error.property === 'phone_number')).toBe(true);
    expect(longPhoneErrors.some((error) => error.property === 'phone_number')).toBe(true);
  });

  it('persists veterinarian specialty_id on admin-created staff accounts', async () => {
    const dto = {
      email: 'VET@EXAMPLE.COM',
      password: 'strong-password',
      role: 'Veterinarian',
      first_name: 'Vet',
      last_name: 'One',
      phone_number: '09171234567',
      license_number: 'LIC-123',
      specialty_id: 'specialty-id',
    } as RegisterDto;

    await service.registerStaff(dto);

    expect(usersService.findByEmail).toHaveBeenCalledWith('vet@example.com');
    expect(manager.create).toHaveBeenCalledWith(
      User,
      expect.objectContaining({ email: 'vet@example.com' }),
    );
    expect(manager.create).toHaveBeenCalledWith(
      Veterinarian,
      expect.objectContaining({
        specialty_id: 'specialty-id',
        user_id: 'user-id',
      }),
    );
  });

  it('does not reveal a deactivated account when its password is wrong', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 4);
    usersService.findByEmail.mockResolvedValue({
      user_id: 'user-id',
      email: 'owner@example.com',
      role: 'Owner',
      is_active: false,
      password_hash: passwordHash,
    });

    await expect(
      service.login('OWNER@example.com', 'wrong-password'),
    ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
  });

  it('returns only the authenticated user and their role-specific profile', async () => {
    const profile = await service.getProfile('user-id');

    expect(profile.user).toEqual(
      expect.objectContaining({
        user_id: 'user-id',
        email: 'owner@example.com',
        role: 'Owner',
      }),
    );
    expect(profile.user).not.toHaveProperty('password_hash');
    expect(profile.profile).toEqual(
      expect.objectContaining({ owner_id: 'owner-id' }),
    );
  });

  it('updates the caller own profile', async () => {
    const user = {
      user_id: 'user-id',
      email: 'owner@example.com',
      role: 'Owner',
    };
    const ownerProfile = {
      user_id: 'user-id',
      first_name: 'Owner',
      last_name: 'One',
      phone_number: '09171234567',
    };
    manager.findOne
      .mockResolvedValueOnce(user)
      .mockResolvedValueOnce(ownerProfile);

    await service.updateProfile('user-id', { first_name: 'Updated' });

    expect(ownerProfile.first_name).toBe('Updated');
    expect(manager.save).toHaveBeenCalledWith(user);
    expect(manager.save).toHaveBeenCalledWith(ownerProfile);
  });
});
