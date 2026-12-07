import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
export declare class AuthService {
    private db;
    private jwt;
    constructor(db: PrismaService, jwt: JwtService);
    register(data: {
        email: string;
        password: string;
        name: string;
    }): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
        householdId: string;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
        householdId: string;
    }>;
    session(id: string, email: string, name: string, householdId: string): {
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
        householdId: string;
    };
}
