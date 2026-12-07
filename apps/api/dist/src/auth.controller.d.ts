import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from './prisma.service';
declare class RegisterDto {
    email: string;
    password: string;
    name: string;
}
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private auth;
    private db;
    private jwt;
    constructor(auth: AuthService, db: PrismaService, jwt: JwtService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
        householdId: string;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
        householdId: string;
    }>;
    me(req: any): Promise<{
        id: string;
        email: string;
        name: string;
    }>;
    current(req: any): Promise<{
        id: string;
        email: string;
        password: string;
        name: string;
        createdAt: Date;
    } | null>;
}
export {};
