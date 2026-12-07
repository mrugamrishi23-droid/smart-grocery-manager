import { Body, Controller, Get, Headers, Param, Post, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
@Controller('households')
export class HouseholdController {
  constructor(private db: PrismaService) {}
  private async user(headers: any) {
    const token = String(headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException();
    const p = new JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
    return p.sub as string;
  }
  @Post() async create(@Headers() h: any, @Body() body: any) {
    const userId = await this.user(h);
    return this.db.household.create({ data: { name: body.name || 'My Household', members: { create: { userId, role: 'OWNER' } }, lists: { create: { title: 'Main List' } } } });
  }
  @Get() async all(@Headers() h: any) {
    const userId = await this.user(h);
    return this.db.household.findMany({ where: { members: { some: { userId } } }, include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } } });
  }
  @Post(':id/invite') async invite(@Headers() h: any, @Param('id') id: string, @Body() body: any) {
    const userId = await this.user(h);
    const owner = await this.db.householdMember.findFirst({ where: { userId, householdId: id, role: 'OWNER' } });
    if (!owner) throw new UnauthorizedException('Household owner access required');
    const user = await this.db.user.findUnique({ where: { email: body.email } });
    if (!user) throw new NotFoundException('User not found');
    return this.db.householdMember.upsert({ where: { userId_householdId: { userId: user.id, householdId: id } }, update: {}, create: { userId: user.id, householdId: id, role: 'MEMBER' } });
  }
}
