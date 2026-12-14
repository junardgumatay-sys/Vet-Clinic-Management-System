import { UserRole } from '../common/enums/role.enum';

export const ALL_USER_ROLES = Object.values(UserRole);
export const STAFF_ROLES = [
  UserRole.ADMIN,
  UserRole.VETERINARIAN,
  UserRole.RECEPTIONIST,
];
export const CLINICAL_STAFF_ROLES = [UserRole.ADMIN, UserRole.VETERINARIAN];