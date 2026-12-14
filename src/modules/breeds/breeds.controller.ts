import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BreedsService } from './breeds.service';
import { CreateBreedDto } from './dto/create-breed.dto';
import { UpdateBreedDto } from './dto/update-breed.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ALL_USER_ROLES } from '../../auth/role-groups';
import { UserRole } from '../../common/enums/role.enum';

@ApiTags('Breeds')
@ApiBearerAuth()
@Controller('breeds')
@Roles(UserRole.ADMIN)
export class BreedsController {
  constructor(private readonly breedsService: BreedsService) {}

  @Post()
  create(@Body() createBreedDto: CreateBreedDto) {
    return this.breedsService.create(createBreedDto);
  }

  @Get()
  @Roles(...ALL_USER_ROLES)
  findAll() {
    return this.breedsService.findAll();
  }

  @Get(':id')
  @Roles(...ALL_USER_ROLES)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.breedsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBreedDto) {
    return this.breedsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.breedsService.remove(id);
  }
}
