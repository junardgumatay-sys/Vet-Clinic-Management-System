import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateOwnerDto } from './create-owner.dto';

export class UpdateOwnerDto extends PartialType(
	PickType(CreateOwnerDto, ['first_name', 'last_name', 'phone_number', 'address'] as const),
) {}
