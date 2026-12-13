import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  const user = {
    user_id: 'user-id',
    email: 'old@example.com',
    role: 'Owner',
    password_hash: '',
    is_active: true,
    refresh_token_hash: null,
  };
  const userRepository = {
    findOneBy: jest.fn(),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    user.email = 'old@example.com';
    user.role = 'Owner';
    user.password_hash = await bcrypt.hash('old-password', 4);
    userRepository.findOneBy.mockResolvedValue(user);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: userRepository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('hashes an updated password and normalizes updated email addresses', async () => {
    await service.update(
      user.user_id,
      {
        password: 'new-password',
        email: 'NEW@EXAMPLE.COM',
      } as UpdateUserDto,
    );

    expect(await bcrypt.compare('new-password', user.password_hash)).toBe(true);
    expect(await bcrypt.compare('old-password', user.password_hash)).toBe(false);
    expect(user.email).toBe('new@example.com');
  });
});
