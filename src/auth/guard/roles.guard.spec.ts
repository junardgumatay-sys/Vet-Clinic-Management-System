import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  it('matches the canonical role value', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['Admin']),
    };
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'Admin' } }),
      }),
    } as unknown as ExecutionContext;
    const guard = new RolesGuard(reflector as unknown as Reflector);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('denies routes that do not declare roles', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValueOnce(false).mockReturnValueOnce(undefined),
    };
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Admin' } }) }),
    } as unknown as ExecutionContext;

    expect(new RolesGuard(reflector as unknown as Reflector).canActivate(context)).toBe(false);
  });
});
