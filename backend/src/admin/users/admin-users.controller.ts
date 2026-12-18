import { Body, Controller, Delete, Get, Header, Param, ParseIntPipe, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import type { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../../users/guards/jwt-auth.guard';
import { AdminUsersService, type Actor, type ListQuery } from './admin-users.service';
import { PermissionGuard, RequirePermission } from './permission.guard';
import { BulkActionDto, CreateUserDto, ReasonDto, StatusActionDto, UpdateUserDto } from './dto';

type Authed = Request & { user: { userId: number; email: string | null; role: UserRole } };
const actorOf = (req: Authed): Actor => ({ userId: req.user.userId, email: req.user.email, role: req.user.role, ip: req.ip });

/** Static routes are declared before `:id` so they are never captured as an id. */
@ApiTags('Admin Users')
@Controller('admin/users')
@UseGuards(JwtAuthGuard, PermissionGuard, ThrottlerGuard)
@Throttle({ default: { limit: 120, ttl: 60_000 } })
@ApiBearerAuth()
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get('access')
  @RequirePermission('users.view')
  @ApiOperation({ summary: 'Role and permissions of the signed-in administrator' })
  access(@Req() req: Authed) {
    return this.users.access(actorOf(req));
  }

  @Get('roles')
  @RequirePermission('users.view')
  @ApiOperation({ summary: 'Role → permission matrix with member counts' })
  roles() {
    return this.users.rolesMatrixWithCounts();
  }

  @Get('stats')
  @RequirePermission('users.view')
  stats() {
    return this.users.stats();
  }

  @Get('audit')
  @RequirePermission('users.view_audit')
  audit(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.users.audit(undefined, Number(limit) || 50, Math.max(1, Number(page) || 1));
  }

  @Get('export')
  @RequirePermission('users.export')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  async export(@Req() req: Authed, @Query() query: ListQuery, @Res() res: Response) {
    const csv = await this.users.exportCsv(actorOf(req), query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="users-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send('﻿' + csv);
  }

  @Post('bulk-actions')
  @RequirePermission('users.view')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  bulk(@Req() req: Authed, @Body() dto: BulkActionDto) {
    // Each bulk action re-checks the permission of its single-user equivalent.
    return this.users.bulkAuthorized(actorOf(req), dto);
  }

  @Get()
  @RequirePermission('users.view')
  list(@Query() query: ListQuery) {
    return this.users.list(query);
  }

  @Post()
  @RequirePermission('users.create')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  create(@Req() req: Authed, @Body() dto: CreateUserDto) {
    return this.users.create(actorOf(req), dto);
  }

  @Get(':id')
  @RequirePermission('users.view')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.users.get(id);
  }

  @Patch(':id')
  @RequirePermission('users.edit')
  update(@Req() req: Authed, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.users.updateAuthorized(actorOf(req), id, dto);
  }

  @Get(':id/activity')
  @RequirePermission('users.view_activity')
  activity(@Param('id', ParseIntPipe) id: number) {
    return this.users.activity(id);
  }

  @Get(':id/sessions')
  @RequirePermission('users.view_security')
  sessions(@Param('id', ParseIntPipe) id: number) {
    return this.users.sessions(id);
  }

  @Get(':id/audit')
  @RequirePermission('users.view_audit')
  userAudit(@Param('id', ParseIntPipe) id: number, @Query('page') page?: string) {
    return this.users.audit(id, 50, Math.max(1, Number(page) || 1));
  }

  @Post(':id/suspend')
  @RequirePermission('users.suspend')
  suspend(@Req() req: Authed, @Param('id', ParseIntPipe) id: number, @Body() dto: StatusActionDto) {
    return this.users.setStatus(actorOf(req), id, dto.status ?? 'SUSPENDED', dto.reason);
  }

  @Post(':id/reactivate')
  @RequirePermission('users.suspend')
  reactivate(@Req() req: Authed, @Param('id', ParseIntPipe) id: number, @Body() dto: ReasonDto) {
    return this.users.setStatus(actorOf(req), id, 'ACTIVE', dto.reason);
  }

  @Post(':id/revoke-sessions')
  @RequirePermission('users.revoke_sessions')
  revoke(@Req() req: Authed, @Param('id', ParseIntPipe) id: number, @Body() dto: ReasonDto) {
    return this.users.revokeSessions(actorOf(req), id, dto.reason);
  }

  @Post(':id/password-reset')
  @RequirePermission('users.send_email')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  passwordReset(@Req() req: Authed, @Param('id', ParseIntPipe) id: number) {
    return this.users.sendPasswordReset(actorOf(req), id);
  }

  @Post(':id/resend-verification')
  @RequirePermission('users.send_email')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  resend(@Req() req: Authed, @Param('id', ParseIntPipe) id: number) {
    return this.users.resendVerification(actorOf(req), id);
  }

  @Delete(':id')
  @RequirePermission('users.delete')
  remove(@Req() req: Authed, @Param('id', ParseIntPipe) id: number, @Body() dto: ReasonDto) {
    return this.users.remove(actorOf(req), id, dto.reason);
  }
}
