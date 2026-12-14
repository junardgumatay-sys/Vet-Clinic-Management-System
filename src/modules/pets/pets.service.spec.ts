import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PetsService } from './pets.service';
import { Pet } from './entities/pet.entity';
import { Owner } from '../owners/entities/owner.entity';

describe('PetsService', () => {
  let service: PetsService;
  const petsRepo = {
    create: jest.fn((values) => values),
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn((entity) => entity),
  };
  const ownersRepo = {
    findOneBy: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PetsService,
        { provide: getRepositoryToken(Pet), useValue: petsRepo },
        { provide: getRepositoryToken(Owner), useValue: ownersRepo },
      ],
    }).compile();

    service = module.get<PetsService>(PetsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('filters pet lists to the authenticated owner', async () => {
    await service.findAll('owner-user-id');

    expect(petsRepo.find).toHaveBeenCalledWith(expect.objectContaining({
      where: { owner: { user_id: 'owner-user-id' } },
    }));
  });

  it('uses the authenticated owner profile when creating a pet', async () => {
    ownersRepo.findOneBy.mockResolvedValue({ owner_id: 'verified-owner-id' });

    await service.create({ owner_id: 'attacker-owner-id' } as any, 'owner-user-id');

    expect(petsRepo.create).toHaveBeenCalledWith({ owner_id: 'verified-owner-id' });
  });
});
