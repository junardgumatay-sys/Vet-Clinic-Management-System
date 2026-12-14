import { Module } from '@nestjs/common';
import { VaccinationsService } from './vacinations.service';
import { VaccinationsController } from './vacinations.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vaccination } from './entities/vacination.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vaccination])],
  controllers: [VaccinationsController],
  providers: [VaccinationsService],
})
export class VaccinationsModule {}
