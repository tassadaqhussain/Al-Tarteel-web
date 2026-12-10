import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

/**
 * CSRF check for cookie-authenticated changes, on top of SameSite=Lax: a browser
 * request must come from one of our own origins. Non-browser clients send none.
 */
@Injectable()
export class SameOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ method: string; headers: Record<string, string | undefined> }>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
    const origin = req.headers.origin;
    if (!origin) return true;
    const allowed = [...(process.env.CORS_ORIGINS ?? '').split(','), process.env.FRONTEND_URL ?? '']
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean);
    if (allowed.includes(origin)) return true;
    if (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
    throw new ForbiddenException('Cross-site request refused.');
  }
}
