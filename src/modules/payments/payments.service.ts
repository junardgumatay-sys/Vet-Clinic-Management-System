import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity';
import { Repository } from 'typeorm';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { DataSource } from 'typeorm';
import { PrescriptionDetail } from '../prescription_details/entities/prescription_detail.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly dataSource: DataSource,
  ) {}  

  create(createPaymentDto: CreatePaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      const amount = await this.calculateAmount(manager, createPaymentDto.appointment_id);
      const payment = manager.create(Payment, {
        appointment_id: createPaymentDto.appointment_id,
        payment_status_id: createPaymentDto.payment_status_id,
        payment_method_id: createPaymentDto.payment_method_id,
        paid_at: createPaymentDto.paid_at
          ? new Date(createPaymentDto.paid_at)
          : undefined,
        amount,
      });
      return manager.save(payment);
    });
  }

  async findAll(query: PaginationDto = new PaginationDto()) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    const [data, total] = await this.paymentRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: {
        appointment: {
          pet: true,
          vet: true,
          appointmentStatus: true
        },
        paymentStatus: true,
        paymentMethod: true
      },
    });
    return { data, meta: { total, page, limit, lastPage: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const payment = await this.paymentRepository.findOne({
      where: { payment_id: id },
      relations: {
        appointment: {
          pet: true,
          vet: true,
          appointmentStatus: true
        },
        paymentStatus: true,
        paymentMethod: true
      },
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ID "${id}" not found`);
    }
    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOne(Payment, {
        where: { payment_id: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!payment) {
        throw new NotFoundException(`Payment with ID "${id}" not found`);
      }
      Object.assign(payment, updatePaymentDto);
      payment.amount = await this.calculateAmount(
        manager,
        updatePaymentDto.appointment_id ?? payment.appointment_id,
      );
      return manager.save(payment);
    });
  }

  async remove(id: string) {
    const payment = await this.findOne(id);
    return this.paymentRepository.softRemove(payment);
  }

  private async calculateAmount(manager: import('typeorm').EntityManager, appointmentId: string) {
    const result = await manager
      .createQueryBuilder(PrescriptionDetail, 'detail')
      .innerJoin('detail.prescription', 'prescription')
      .innerJoin('prescription.medicalRecord', 'medicalRecord')
      .select('COALESCE(SUM(detail.quantity * detail.unit_price), 0)', 'amount')
      .where('medicalRecord.appointment_id = :appointmentId', { appointmentId })
      .getRawOne<{ amount: string }>();
    return Number(result?.amount ?? 0);
  }
}
