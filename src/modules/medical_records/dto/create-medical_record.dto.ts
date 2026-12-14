import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateMedicalRecordDto {
    @IsUUID()
    @IsNotEmpty()
    appointment_id: string

    @IsOptional()
    @IsString()
    diagnosis?: string

    @IsOptional()
    @IsString()
    treatment_plan: string
}
