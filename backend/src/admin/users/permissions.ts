import type { UserRole } from '@prisma/client';

/** Granular permissions for the user-management module. Enforced on the server by PermissionGuard. */
export const PERMISSIONS = [
  'users.view',
  'users.view_activity', // personal reading / hifz data — treated as sensitive
  'users.view_security', // sessions, devices
  'users.view_audit',
  'users.create',
  'users.edit',
  'users.export',
  'users.send_email',
  'users.revoke_sessions',
  'users.suspend',
  'users.delete',
  'users.manage_roles',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'SUPPORT_AGENT', 'ANALYST', 'USER'];

/** Higher rank manages lower rank. Equal rank can never manage each other (except Super Admin over Super Admin). */
export const ROLE_RANK: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  ADMIN: 80,
  CONTENT_MANAGER: 50,
  SUPPORT_AGENT: 40,
  ANALYST: 30,
  USER: 0,
};

export const ROLE_LABEL: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  CONTENT_MANAGER: 'Content Manager',
  SUPPORT_AGENT: 'Support Agent',
  ANALYST: 'Analyst',
  USER: 'Registered User',
};

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  SUPER_ADMIN: PERMISSIONS,
  ADMIN: PERMISSIONS,
  CONTENT_MANAGER: ['users.view'],
  SUPPORT_AGENT: ['users.view', 'users.view_security', 'users.edit', 'users.send_email', 'users.revoke_sessions'],
  ANALYST: ['users.view', 'users.view_activity', 'users.export'],
  USER: [],
};

export function permissionsFor(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function can(role: UserRole, permission: Permission): boolean {
  return permissionsFor(role).includes(permission);
}

export type RoleDecision = { ok: true } | { ok: false; message: string };

/** May `actor` act on an account that currently has `target` role? */
export function canManageRole(actor: UserRole, target: UserRole): boolean {
  if (actor === 'SUPER_ADMIN') return true;
  return ROLE_RANK[actor] > ROLE_RANK[target];
}

/** May `actor` grant `next` to somebody? Prevents privilege escalation. */
export function canGrantRole(actor: UserRole, next: UserRole): boolean {
  if (actor === 'SUPER_ADMIN') return true;
  return ROLE_RANK[actor] > ROLE_RANK[next];
}
