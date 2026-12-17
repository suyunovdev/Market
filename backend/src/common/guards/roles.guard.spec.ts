import { describe, expect, it } from 'vitest';
import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../generated/prisma/client.js';
import { Roles } from '../decorators/roles.decorator.js';
import { Public } from '../decorators/public.decorator.js';
import { RolesGuard } from './roles.guard.js';

class Controller {
  @Roles(Role.OWNER, Role.MANAGER)
  restricted(this: void) {}

  open(this: void) {}

  @Public()
  @Roles(Role.OWNER)
  publicWithRole(this: void) {}
}

describe('RolesGuard', () => {
  const controller = new Controller();
  const guard = new RolesGuard(new Reflector());
  const context = (handler: () => void, role: Role | undefined) =>
    ({
      getHandler: () => handler,
      getClass: () => Controller,
      switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
    }) as unknown as ExecutionContext;

  it("ro'yxatdagi rolni o'tkazadi", () => {
    expect(guard.canActivate(context(controller.restricted, Role.MANAGER))).toBe(true);
  });

  it('boshqa rolni 403 bilan rad etadi', () => {
    expect(() => guard.canActivate(context(controller.restricted, Role.CASHIER))).toThrow(
      ForbiddenException,
    );
  });

  it("rol belgilanmagan endpoint kirgan har bir xodimga ochiq", () => {
    expect(guard.canActivate(context(controller.open, Role.STOREKEEPER))).toBe(true);
  });

  it('ochiq (@Public) endpointda rol tekshirilmaydi', () => {
    expect(guard.canActivate(context(controller.publicWithRole, undefined))).toBe(true);
  });
});
