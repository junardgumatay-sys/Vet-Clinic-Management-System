import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEmail,
    IsIn,
    IsNotEmpty,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
    ValidateIf,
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
        description: 'Public registration only accepts Owner; staff roles require an Admin.',
    })
    @IsString()
    @IsNotEmpty()
    @IsIn(['Admin', 'Veterinarian', 'Receptionist', 'Owner'])
    role: string;

    @ApiProperty({ example: 'Juan', maxLength: 50 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    first_name: string;

    @ApiProperty({ example: 'Dela Cruz', maxLength: 50 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    last_name: string;

    @ApiProperty({ example: '09171234567', maxLength: 20 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    phone_number: string;

    @ApiPropertyOptional({ example: '123 Rizal St, Butuan City', description: 'Used when role is Owner' })
    @ValidateIf((dto: RegisterDto) => dto.role === 'Owner')
    @IsString()
    address?: string;

    @ApiPropertyOptional({ example: 'PRC-12345', description: 'Required when role is Veterinarian' })
    @ValidateIf((dto: RegisterDto) => dto.role === 'Veterinarian')
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    license_number: string;

    @ApiPropertyOptional({ example: 'UUID', description: 'Required when role is Veterinarian' })
    @ValidateIf((dto: RegisterDto) => dto.role === 'Veterinarian')
    @IsUUID()
    @IsNotEmpty()
    specialty_id: string;
}
