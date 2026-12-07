import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
@Injectable()
export class HouseholdAuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (req.url.startsWith('/auth/register') || req.url.startsWith('/auth/login')) return true;
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException('Bearer token required');
    try { req.user = this.jwt.verify(token); return true; }
    catch { throw new UnauthorizedException('Invalid or expired token'); }
  }
}
