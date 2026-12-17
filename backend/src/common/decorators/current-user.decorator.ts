import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Role } from '../../generated/prisma/client.js';

/**
 * `JwtAuthGuard` har so'rovda bazadan o'qib `request.user` ga qo'yadigan xodim.
 * T-13 da `storeId` va `branchId` qo'shiladi.
 */
export interface CurrentUserPayload {
  id: number;
  fullName: string;
  username: string;
  role: Role;
  isActive: boolean;
  mustChangePassword: boolean;
}

/** `@CurrentUser() user` yoki `@CurrentUser('id') userId`. */
export const CurrentUser = createParamDecorator(
  (data: keyof CurrentUserPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as CurrentUserPayload;
    return data ? user?.[data] : user;
  },
);
