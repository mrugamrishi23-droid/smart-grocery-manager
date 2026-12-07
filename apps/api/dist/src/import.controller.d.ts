import { PrismaService } from './prisma.service';
export declare class ImportController {
    private db;
    constructor(db: PrismaService);
    private household;
    receipt(h: any, file: Express.Multer.File): Promise<{
        imported: {
            item: any;
            lot: any;
            price: any;
        }[];
    }>;
    barcode(h: any, code: string): Promise<any>;
}
