import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('digest')
export class DigestProcessor extends WorkerHost {
  async process(job: Job<{ householdId: string }>): Promise<{ processed: boolean; householdId: string }> {
    return { processed: true, householdId: job.data.householdId };
  }
}
