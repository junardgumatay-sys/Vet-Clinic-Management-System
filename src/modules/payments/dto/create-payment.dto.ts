import { IsDateString, IsNotEmpty, IsOptional, IsUUID } from "class-validator";

export class CreatePaymentDto {
    @IsUUID()
    @IsNotEmpty()
    appointment_id: string;

    @IsUUID()
    @IsNotEmpty()
    payment_status_id: string;

    @IsUUID()
    @IsNotEmpty()
    payment_method_id: string;

    @IsOptional()
    @IsDateString()
    paid_at: string;
}
