import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'owner@example.com', maxLength: 100 })
  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({ example: 'Juan', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  first_name?: string;

  @ApiPropertyOptional({ example: 'Dela Cruz', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  last_name?: string;

  @ApiPropertyOptional({ example: '09171234567', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone_number?: string;

  @ApiPropertyOptional({ example: '123 Rizal St, Butuan City' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'Required to change password',
    minLength: 6,
  })
  @IsOptional()
  @IsString()
  current_password?: string;

  @ApiPropertyOptional({
    description: 'Provide with current_password to change password',
    minLength: 6,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(12)
  @MaxLength(255)
  new_password?: string;
}
