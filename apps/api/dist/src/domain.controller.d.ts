import { PrismaService } from './prisma.service';
import { Queue } from 'bullmq';
export declare class DomainController {
    private db;
    private queue;
    constructor(db: PrismaService, queue: Queue);
    private household;
    restocks(h: any): Promise<({
        type: string;
        item: {
            inventory: {
                id: string;
                itemId: string;
                qty: number;
                unit: import(".prisma/client").$Enums.Unit;
                boughtAt: Date;
                expiryAt: Date | null;
                notes: string | null;
                consumedQty: number;
            }[];
        } & {
            id: string;
            name: string;
            householdId: string;
            barcode: string | null;
            defaultUnit: import(".prisma/client").$Enums.Unit;
            minQty: number;
            category: string | null;
            preferredStore: string | null;
            preferredAisle: string | null;
        };
        remaining: number;
        suggestedQty: number;
        expiryCount?: undefined;
    } | {
        type: string;
        item: {
            inventory: {
                id: string;
                itemId: string;
                qty: number;
                unit: import(".prisma/client").$Enums.Unit;
                boughtAt: Date;
                expiryAt: Date | null;
                notes: string | null;
                consumedQty: number;
            }[];
        } & {
            id: string;
            name: string;
            householdId: string;
            barcode: string | null;
            defaultUnit: import(".prisma/client").$Enums.Unit;
            minQty: number;
            category: string | null;
            preferredStore: string | null;
            preferredAisle: string | null;
        };
        remaining: number;
        expiryCount: number;
        suggestedQty?: undefined;
    })[]>;
    apply(h: any): Promise<{
        added: number;
    }>;
    recipes(h: any): Promise<({
        ingredients: {
            id: string;
            name: string;
            itemId: string | null;
            qty: number;
            unit: import(".prisma/client").$Enums.Unit;
            recipeId: string;
        }[];
    } & {
        id: string;
        householdId: string;
        title: string;
        stepsMd: string;
    })[]>;
    createRecipe(h: any, b: any): Promise<{
        ingredients: {
            id: string;
            name: string;
            itemId: string | null;
            qty: number;
            unit: import(".prisma/client").$Enums.Unit;
            recipeId: string;
        }[];
    } & {
        id: string;
        householdId: string;
        title: string;
        stepsMd: string;
    }>;
    recipeToList(h: any, id: string): Promise<{
        added: number;
    }>;
    priceHistory(h: any, itemId: string): Promise<{
        history: {
            id: string;
            itemId: string;
            store: string | null;
            price: number;
            currency: string;
            recordedAt: Date;
        }[];
        trend: string;
    }>;
    addPrice(h: any, b: any): Promise<{
        id: string;
        itemId: string;
        store: string | null;
        price: number;
        currency: string;
        recordedAt: Date;
    }>;
    notifications(h: any): Promise<{
        id: string;
        createdAt: Date;
        householdId: string;
        type: string;
        message: string;
        read: boolean;
    }[]>;
}
