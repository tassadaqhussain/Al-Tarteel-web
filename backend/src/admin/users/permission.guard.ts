import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from '@prisma/client';
import { can, type Permission } from './permissions';

const KEY = 'required-permission';
export const RequirePermission = (permission: Permission) => SetMetadata(KEY, permission);

/** Reads the effective role placed on the request by JwtStrategy and checks the route's permission. */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission | undefined>(KEY, [context.getHandler(), context.getClass()]);
    const req = context.switchToHttp().getRequest<{ user?: { role?: UserRole } }>();
    // Fail closed: a route without a declared permission is never reachable.
    if (!required || !req.user?.role || !can(req.user.role, required)) {
      throw new ForbiddenException('You do not have permission to perform this action');
    }
    return true;
  }
}
