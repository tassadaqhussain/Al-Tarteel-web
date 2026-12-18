import { ForbiddenException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { UserRole } from '@prisma/client';
import { csvCell, toCsv } from './csv';
import { can, canGrantRole, canManageRole, permissionsFor, PERMISSIONS, ROLES } from './permissions';
import { PermissionGuard } from './permission.guard';
import { describeAgent, maskIp } from './admin-users.service';

describe('csv formula-injection protection', () => {
  it.each(['=1+1', '+SUM(A1)', '-2+3', '@cmd', '\t=x', '\r=x'])('neutralises %j', (v) => {
    expect(csvCell(v).startsWith(`"'`)).toBe(true);
  });
  it('quotes embedded quotes and flattens newlines', () => {
    expect(csvCell('a "b"\nc')).toBe('"a ""b"" c"');
  });
  it('leaves normal text and null alone', () => {
    expect(csvCell('Amina')).toBe('"Amina"');
    expect(csvCell(null)).toBe('""');
  });
  it('builds rows with CRLF', () => {
    expect(toCsv(['a'], [['=x']])).toBe(`"a"\r\n"'=x"\r\n`);
  });
});

describe('role permissions', () => {
  it('gives Super Admin every permission and Registered User none', () => {
    expect(permissionsFor('SUPER_ADMIN')).toHaveLength(PERMISSIONS.length);
    expect(permissionsFor('USER')).toHaveLength(0);
  });
  it('keeps personal activity data away from support and content roles', () => {
    expect(can('SUPPORT_AGENT', 'users.view_activity')).toBe(false);
    expect(can('CONTENT_MANAGER', 'users.view_activity')).toBe(false);
    expect(can('ANALYST', 'users.view_activity')).toBe(true);
    expect(can('ANALYST', 'users.suspend')).toBe(false);
  });
  it('prevents privilege escalation', () => {
    expect(canGrantRole('ADMIN', 'SUPER_ADMIN')).toBe(false);
    expect(canGrantRole('ADMIN', 'ADMIN')).toBe(false);
    expect(canGrantRole('ADMIN', 'SUPPORT_AGENT')).toBe(true);
    expect(canGrantRole('SUPPORT_AGENT', 'ADMIN')).toBe(false);
    expect(canGrantRole('SUPER_ADMIN', 'SUPER_ADMIN')).toBe(true);
  });
  it('only lets a role manage strictly lower roles (Super Admin excepted)', () => {
    expect(canManageRole('ADMIN', 'SUPER_ADMIN')).toBe(false);
    expect(canManageRole('ADMIN', 'ADMIN')).toBe(false);
    expect(canManageRole('ADMIN', 'USER')).toBe(true);
    expect(canManageRole('ANALYST', 'SUPPORT_AGENT')).toBe(false);
  });
  it('defines permissions for every role', () => {
    for (const r of ROLES) expect(Array.isArray(permissionsFor(r))).toBe(true);
  });
});

describe('PermissionGuard', () => {
  const ctx = (role?: UserRole) => ({
    getHandler: () => null, getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
  }) as unknown as ExecutionContext;
  const guard = (required?: string) => new PermissionGuard({ getAllAndOverride: () => required } as unknown as Reflector);

  it('allows a role that holds the permission', () => {
    expect(guard('users.export').canActivate(ctx('ANALYST'))).toBe(true);
  });
  it('rejects a role without it, a missing user, and an undeclared route', () => {
    expect(() => guard('users.delete').canActivate(ctx('SUPPORT_AGENT'))).toThrow(ForbiddenException);
    expect(() => guard('users.view').canActivate(ctx())).toThrow(ForbiddenException);
    expect(() => guard(undefined).canActivate(ctx('SUPER_ADMIN'))).toThrow(ForbiddenException);
  });
});

describe('privacy helpers', () => {
  it('masks IPv4 and IPv6 addresses', () => {
    expect(maskIp('203.0.113.77')).toBe('203.0.•.•');
    expect(maskIp('2001:db8:85a3:8d3:1319:8a2e:370:7348')).toBe('2001:db8:85a3:…');
    expect(maskIp(null)).toBeNull();
  });
  it('summarises user agents without leaking the raw string', () => {
    expect(describeAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120 Safari/537')).toBe('Chrome on macOS');
    expect(describeAgent(null)).toBe('Unknown device');
  });
});
