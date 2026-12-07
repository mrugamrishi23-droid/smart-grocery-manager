import { Queue } from 'bullmq';
import { PrismaService } from './prisma.service';
export declare class JobsService {
    private db;
    private queue;
    constructor(db: PrismaService, queue: Queue);
    dailyDigest(): Promise<void>;
}
