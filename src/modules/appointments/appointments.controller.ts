import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Query, Request } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QueryAppointmentsDto } from './dto/query-appointments.dto';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ALL_USER_ROLES, STAFF_ROLES } from '../../auth/role-groups';
import { UserRole } from '../../common/enums/role.enum';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('appointments')
@Roles(...ALL_USER_ROLES)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  create(@Body() createAppointmentDto: CreateAppointmentDto, @Request() req: { user: { userId: string; role: string } }) {
    return this.appointmentsService.create(createAppointmentDto, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Get()
  findAll(@Query() query: QueryAppointmentsDto, @Request() req: { user: { userId: string; role: string } }) {
    return this.appointmentsService.findAll(query, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req: { user: { userId: string; role: string } }) {
    return this.appointmentsService.findOne(id, req.user.role === UserRole.OWNER ? req.user.userId : undefined);
  }

  @Patch(':id')
    @Roles(...STAFF_ROLES)
    update(@Param('id', ParseUUIDPipe) id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(id, updateAppointmentDto);
  }

  @Delete(':id')
  @Roles(...STAFF_ROLES)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentsService.remove(id);
  }
}
