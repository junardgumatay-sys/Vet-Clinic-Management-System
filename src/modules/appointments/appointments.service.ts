import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Veterinarian } from '../veterinarians/entities/veterinarian.entity';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { QueryAppointmentsDto } from './dto/query-appointments.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

const APPOINTMENT_DURATION_MINUTES = 30;
const APPOINTMENT_DURATION_MS = APPOINTMENT_DURATION_MINUTES * 60 * 1000;

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentsRepo: Repository<Appointment>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto) {
    return this.dataSource.transaction(async (manager) => {
      await this.lockVeterinarian(manager, createAppointmentDto.vet_id);
      const appointmentDate = new Date(createAppointmentDto.appointment_date);
      await this.ensureNoOverlap(
        manager,
        createAppointmentDto.vet_id,
        appointmentDate,
      );

      const appointment = manager.create(Appointment, {
        pet_id: createAppointmentDto.pet_id,
        vet_id: createAppointmentDto.vet_id,
        appointment_status_id: createAppointmentDto.appointment_status_id,
        appointment_date: appointmentDate,
        reason: createAppointmentDto.reason,
      });
      return manager.save(appointment);
    });
  }

  async findAll(query: QueryAppointmentsDto = {}) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [data, total] = await this.appointmentsRepo.findAndCount({
      where: {
        ...(query.vet_id && { vet_id: query.vet_id }),
        ...(query.appointment_status_id && {
          appointment_status_id: query.appointment_status_id,
        }),
      },
      relations: { pet: true, vet: true, appointmentStatus: true },
      skip: (page - 1) * limit,
      take: limit,
      order: { appointment_date: 'DESC' },
    });

    return {
      data,
      meta: { total, page, limit, lastPage: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const appointment = await this.appointmentsRepo.findOne({
      where: { appointment_id: id },
      relations: {
        pet: true,
        vet: true,
        appointmentStatus: true,
      },
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID "${id}" not found`);
    }

    return appointment;
  }

  async update(id: string, updateAppointmentDto: UpdateAppointmentDto) {
    return this.dataSource.transaction(async (manager) => {
      const appointment = await manager.findOne(Appointment, {
        where: { appointment_id: id },
      });
      if (!appointment) {
        throw new NotFoundException(`Appointment with ID "${id}" not found`);
      }

      const vetId = updateAppointmentDto.vet_id ?? appointment.vet_id;
      const appointmentDate = updateAppointmentDto.appointment_date
        ? new Date(updateAppointmentDto.appointment_date)
        : appointment.appointment_date;

      if (updateAppointmentDto.vet_id || updateAppointmentDto.appointment_date) {
        await this.lockVeterinarian(manager, vetId);
        await this.ensureNoOverlap(manager, vetId, appointmentDate, id);
      }

      Object.assign(appointment, updateAppointmentDto, {
        appointment_date: appointmentDate,
      });
      return manager.save(appointment);
    });
  }

  async remove(id: string) {
    const appointment = await this.findOne(id);
    return this.appointmentsRepo.remove(appointment);
  }

  private async lockVeterinarian(
    manager: EntityManager,
    vetId: string,
  ) {
    const veterinarian = await manager.findOne(Veterinarian, {
      where: { vet_id: vetId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!veterinarian) {
      throw new NotFoundException(`Veterinarian with ID "${vetId}" not found`);
    }
  }

  private async ensureNoOverlap(
    manager: EntityManager,
    vetId: string,
    appointmentDate: Date,
    excludeAppointmentId?: string,
  ) {
    const windowStart = new Date(appointmentDate.getTime() - APPOINTMENT_DURATION_MS);
    const windowEnd = new Date(appointmentDate.getTime() + APPOINTMENT_DURATION_MS);
    const query = manager
      .getRepository(Appointment)
      .createQueryBuilder('appointment')
      .where('appointment.vet_id = :vetId', { vetId })
      .andWhere('appointment.appointment_date > :windowStart', { windowStart })
      .andWhere('appointment.appointment_date < :windowEnd', { windowEnd });

    if (excludeAppointmentId) {
      query.andWhere('appointment.appointment_id != :excludeAppointmentId', {
        excludeAppointmentId,
      });
    }

    if (await query.getOne()) {
      throw new ConflictException(
        `This veterinarian already has an appointment within ${APPOINTMENT_DURATION_MINUTES} minutes`,
      );
    }
  }
}
