import { IsNotEmpty, MaxLength, IsString, IsOptional, IsBoolean } from "class-validator";

export class CreateSpeciesDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string;

    @IsOptional()
    @MaxLength(255)
    @IsString()
    description: string;

    @IsOptional()
    @IsBoolean()
    isactive: boolean;
}
