import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { UserRole } from '../../../common/enums/role.enum';

export class CreateUserDto {
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(100)
    email: string

    @IsString()
    @IsNotEmpty()
    @MinLength(12)
    @MaxLength(255)
    password: string

    @IsString()
    @IsNotEmpty()
    @IsIn(Object.values(UserRole))
    role: UserRole
}
