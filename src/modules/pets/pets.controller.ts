import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Request } from '@nestjs/common';
import { PetsService } from './pets.service';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ALL_USER_ROLES, STAFF_ROLES } from '../../auth/role-groups';
import { UserRole } from '../../common/enums/role.enum';

@ApiTags('Pets')
@ApiBearerAuth()
@Controller('pets')
@Roles(...ALL_USER_ROLES)
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Post()
  create(@Body() createPetDto: CreatePetDto, @Request() req: { user: { userId: string; role: string } }) {
    return this.petsService.create(createPetDto, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Get()
  findAll(@Request() req: { user: { userId: string; role: string } }) {
    return this.petsService.findAll(req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req: { user: { userId: string; role: string } }) {
    return this.petsService.findOne(id, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Patch(':id')
  update(
  @Param('id', ParseUUIDPipe) id: string,
  @Body() updatePetDto: UpdatePetDto,
  @Request() req: { user: { userId: string; role: string } },
  ) {
    return this.petsService.update(id, updatePetDto, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Delete(':id')
  @Roles(...STAFF_ROLES)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.petsService.remove(id);
  }
}
