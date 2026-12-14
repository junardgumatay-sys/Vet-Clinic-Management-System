import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateAdminDto } from './create-admin.dto';

export class UpdateAdminDto extends PartialType(
	PickType(CreateAdminDto, ['first_name', 'last_name', 'phone_number'] as const),
) {}
