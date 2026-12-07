import { PrismaService } from './prisma.service';
export declare class HouseholdController {
    private db;
    constructor(db: PrismaService);
    private user;
    create(h: any, body: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
    }>;
    all(h: any): Promise<({
        members: ({
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            userId: string;
            role: import(".prisma/client").$Enums.Role;
            householdId: string;
        })[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
    })[]>;
    invite(h: any, id: string, body: any): Promise<{
        id: string;
        userId: string;
        role: import(".prisma/client").$Enums.Role;
        householdId: string;
    }>;
}
