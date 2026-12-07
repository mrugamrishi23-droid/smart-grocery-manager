import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
export declare class DigestProcessor extends WorkerHost {
    process(job: Job<{
        householdId: string;
    }>): Promise<{
        processed: boolean;
        householdId: string;
    }>;
}
