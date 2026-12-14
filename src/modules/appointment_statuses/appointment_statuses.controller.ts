import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AppointmentStatusesService } from './appointment_statuses.service';
import { CreateAppointmentStatusDto } from './dto/create-appointment_status.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ALL_USER_ROLES } from '../../auth/role-groups';
import { UserRole } from '../../common/enums/role.enum';

@ApiTags('Appointment Statuses')
@ApiBearerAuth()
@Controller('appointment-statuses')
@Roles(UserRole.ADMIN)
export class AppointmentStatusesController {
  constructor(private readonly appointmentStatusesService: AppointmentStatusesService) {}

  @Post()
  create(@Body() createAppointmentStatusDto: CreateAppointmentStatusDto) {
    return this.appointmentStatusesService.create(createAppointmentStatusDto);
  }

  @Get()
  @Roles(...ALL_USER_ROLES)
  findAll() {
    return this.appointmentStatusesService.findAll();
  }

  @Get(':id')
  @Roles(...ALL_USER_ROLES)
  findOne(@Param('id') id: string) {
    return this.appointmentStatusesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAppointmentStatusDto: any) {
    return this.appointmentStatusesService.update(id, updateAppointmentStatusDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.appointmentStatusesService.remove(id);
  }
}
