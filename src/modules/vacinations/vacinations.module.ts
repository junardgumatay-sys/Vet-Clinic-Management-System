import { Module } from '@nestjs/common';
import { VacinationsService } from './vacinations.service';
import { VacinationsController } from './vacinations.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vaccination } from './entities/vacination.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vaccination])],
  controllers: [VacinationsController],
  providers: [VacinationsService],
})
export class VacinationsModule {}
