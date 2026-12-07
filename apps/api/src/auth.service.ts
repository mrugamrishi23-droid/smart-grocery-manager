import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(private db: PrismaService, private jwt: JwtService) {}
  async register(data: { email: string; password: string; name: string }) {
    if (await this.db.user.findUnique({ where: { email: data.email } })) throw new ConflictException('Email already registered');
    const user = await this.db.user.create({ data: { ...data, password: await bcrypt.hash(data.password, 10) } });
    const household = await this.db.household.create({ data: { name: `${user.name}'s Household`, members: { create: { userId: user.id, role: 'OWNER' } }, lists: { create: { title: 'Main List' } } } });
    return this.session(user.id, user.email, user.name, household.id);
  }
  async login(email: string, password: string) {
    const user = await this.db.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) throw new UnauthorizedException('Invalid email or password');
    const membership = await this.db.householdMember.findFirst({ where: { userId: user.id }, include: { household: true } });
    return this.session(user.id, user.email, user.name, membership?.householdId || '');
  }
  session(id: string, email: string, name: string, householdId: string) {
    return { accessToken: this.jwt.sign({ sub: id, email, householdId }), user: { id, email, name }, householdId };
  }
}
