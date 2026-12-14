import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Query } from '@nestjs/common';
import { MedicalRecordsService } from './medical_records.service';
import { CreateMedicalRecordDto } from './dto/create-medical_record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical_record.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from '@nestjs/common';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ALL_USER_ROLES, CLINICAL_STAFF_ROLES } from '../../auth/role-groups';
import { UserRole } from '../../common/enums/role.enum';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Medical Records')
@ApiBearerAuth()
@Controller('medical-records')
@Roles(...CLINICAL_STAFF_ROLES)
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Post()
  create(@Body() createMedicalRecordDto: CreateMedicalRecordDto) {
    return this.medicalRecordsService.create(createMedicalRecordDto);
  }

  @Get()
  @Roles(...ALL_USER_ROLES)
  findAll(@Query() query: PaginationDto, @Request() req: { user: { userId: string; role: string } }) {
    return this.medicalRecordsService.findAll(query, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Get(':id')
  @Roles(...ALL_USER_ROLES)
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req: { user: { userId: string; role: string } }) {
    return this.medicalRecordsService.findOne(id, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateMedicalRecordDto: UpdateMedicalRecordDto) {
    return this.medicalRecordsService.update(id, updateMedicalRecordDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.medicalRecordsService.remove(id);
  }
}
