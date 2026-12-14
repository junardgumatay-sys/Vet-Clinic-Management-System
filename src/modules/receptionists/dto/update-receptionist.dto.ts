import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateReceptionistDto } from './create-receptionist.dto';

export class UpdateReceptionistDto extends PartialType(
	PickType(CreateReceptionistDto, ['first_name', 'last_name', 'phone_number'] as const),
) {}
