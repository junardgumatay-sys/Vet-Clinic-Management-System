import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { VaccinationsService } from './vacinations.service';
import { CreateVaccinationDto } from './dto/create-vacination.dto';
import { UpdateVaccinationDto } from './dto/update-vacination.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CLINICAL_STAFF_ROLES } from '../../auth/role-groups';

@ApiTags('Vaccinations')
@ApiBearerAuth()
@Controller('vaccinations')
@Roles(...CLINICAL_STAFF_ROLES)
export class VaccinationsController {
  constructor(private readonly vacinationsService: VaccinationsService) {}

  @Post()
  create(@Body() createVaccinationDto: CreateVaccinationDto) {
    return this.vacinationsService.create(createVaccinationDto);
  }

  @Get()
  findAll() {
    return this.vacinationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vacinationsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateVaccinationDto: UpdateVaccinationDto) {
    return this.vacinationsService.update(id, updateVaccinationDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.vacinationsService.remove(id);
  }
}
