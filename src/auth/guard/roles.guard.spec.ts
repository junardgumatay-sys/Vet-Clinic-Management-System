import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  it('matches role names regardless of case', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['ADMIN']),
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
});
