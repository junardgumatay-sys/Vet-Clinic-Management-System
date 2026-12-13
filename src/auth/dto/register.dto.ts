import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEmail,
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class RegisterDto {
    @ApiProperty({ example: 'juan.delacruz@email.com', maxLength: 100 })
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(100)
    email: string;

    @ApiProperty({ example: 'StrongPass@123', minLength: 6, maxLength: 255 })
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    @MaxLength(255)
    password: string;

    @ApiProperty({
        example: 'Owner',
        enum: ['Admin', 'Veterinarian', 'Receptionist', 'Owner'],
    })
    @IsString()
    @IsNotEmpty()
    @IsIn(['Admin', 'Veterinarian', 'Receptionist', 'Owner'])
    role: string;

    @ApiProperty({ example: 'Juan' })
    @IsString()
    @IsNotEmpty()
    first_name: string;

    @ApiProperty({ example: 'Dela Cruz' })
    @IsString()
    @IsNotEmpty()
    last_name: string;

    @ApiPropertyOptional({ example: '09171234567' })
    @IsOptional()
    @IsString()
    phone_number?: string;

    @ApiPropertyOptional({ example: '123 Rizal St, Butuan City', description: 'Used when role is Owner' })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional({ example: 'PRC-12345', description: 'Used when role is Veterinarian' })
    @IsOptional()
    @IsString()
    license_number?: string;

    @ApiPropertyOptional({ example: 'Small Animal Medicine', description: 'Used when role is Veterinarian' })
    @IsOptional()
    @IsString()
    specialization?: string;
}