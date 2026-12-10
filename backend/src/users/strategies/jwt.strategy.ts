import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../../crypto/crypto-provider';
import { ACCESS_COOKIE } from '../../auth/auth-cookies';
import { isAdminEmail } from '../../admin/admin.util';

function cookieOrBearerExtractor(req: Request): string | null {
  const fromCookie = req?.cookies?.[ACCESS_COOKIE];
  if (typeof fromCookie === 'string' && fromCookie.length > 0) return fromCookie;
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CRYPTO_PROVIDER) crypto: CryptoProvider,
  ) {
    super({
      jwtFromRequest: cookieOrBearerExtractor,
      ignoreExpiration: false,
      // The key is chosen per token from its "kid" header.
      secretOrKeyProvider: (_req: Request, token: string, done: (err: Error | null, secret?: string) => void) => {
        try {
          done(null, crypto.tokenVerification(token).secret);
        } catch (err) {
          done(err as Error);
        }
      },
      algorithms: crypto.acceptedTokenAlgorithms(),
    });
  }

  async validate(payload: { sub: number }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, isAdmin: true },
    });
    if (!user) throw new UnauthorizedException();
    return { userId: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin || isAdminEmail(user.email) };
  }
}
