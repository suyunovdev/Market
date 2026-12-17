import { SetMetadata } from '@nestjs/common';
import type { Role } from '../../generated/prisma/client.js';

export const ROLES_KEY = 'requiredRoles';

/**
 * Endpoint kimga ochiq: `@Roles(Role.OWNER, Role.MANAGER)`.
 * Belgilanmasa — kirgan har bir xodimga. Rollar matritsasi — arxitektura.md, 9-bo'lim.
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
