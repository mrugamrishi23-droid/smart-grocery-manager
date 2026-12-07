import { PrismaService } from './prisma.service';
export declare class GroceryController {
    private db;
    constructor(db: PrismaService);
    private context;
    createItem(h: any, b: any): Promise<{
        id: string;
        name: string;
        householdId: string;
        barcode: string | null;
        defaultUnit: import(".prisma/client").$Enums.Unit;
        minQty: number;
        category: string | null;
        preferredStore: string | null;
        preferredAisle: string | null;
    }>;
    items(h: any): Promise<({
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
    })[]>;
    patchItem(h: any, id: string, b: any): Promise<{
        id: string;
        name: string;
        householdId: string;
        barcode: string | null;
        defaultUnit: import(".prisma/client").$Enums.Unit;
        minQty: number;
        category: string | null;
        preferredStore: string | null;
        preferredAisle: string | null;
    }>;
    addLot(h: any, b: any): Promise<{
        id: string;
        itemId: string;
        qty: number;
        unit: import(".prisma/client").$Enums.Unit;
        boughtAt: Date;
        expiryAt: Date | null;
        notes: string | null;
        consumedQty: number;
    }>;
    consume(h: any, b: any): Promise<{
        id: string;
        itemId: string;
        qty: number;
        unit: import(".prisma/client").$Enums.Unit;
        boughtAt: Date;
        expiryAt: Date | null;
        notes: string | null;
        consumedQty: number;
    }>;
    overview(h: any): Promise<{
        remainingQty: number;
        item: {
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
        id: string;
        itemId: string;
        qty: number;
        unit: import(".prisma/client").$Enums.Unit;
        boughtAt: Date;
        expiryAt: Date | null;
        notes: string | null;
        consumedQty: number;
    }[]>;
    currentList(h: any): Promise<{
        entries: ({
            item: {
                id: string;
                name: string;
                householdId: string;
                barcode: string | null;
                defaultUnit: import(".prisma/client").$Enums.Unit;
                minQty: number;
                category: string | null;
                preferredStore: string | null;
                preferredAisle: string | null;
            } | null;
        } & {
            id: string;
            itemId: string | null;
            qty: number | null;
            unit: import(".prisma/client").$Enums.Unit | null;
            listId: string;
            customText: string | null;
            neededBy: Date | null;
            checked: boolean;
            source: string | null;
        })[];
    } & {
        id: string;
        createdAt: Date;
        householdId: string;
        title: string;
    }>;
    addEntry(h: any, listId: string, b: any): Promise<{
        item: {
            id: string;
            name: string;
            householdId: string;
            barcode: string | null;
            defaultUnit: import(".prisma/client").$Enums.Unit;
            minQty: number;
            category: string | null;
            preferredStore: string | null;
            preferredAisle: string | null;
        } | null;
    } & {
        id: string;
        itemId: string | null;
        qty: number | null;
        unit: import(".prisma/client").$Enums.Unit | null;
        listId: string;
        customText: string | null;
        neededBy: Date | null;
        checked: boolean;
        source: string | null;
    }>;
    check(h: any, id: string, b: any): Promise<{
        id: string;
        itemId: string | null;
        qty: number | null;
        unit: import(".prisma/client").$Enums.Unit | null;
        listId: string;
        customText: string | null;
        neededBy: Date | null;
        checked: boolean;
        source: string | null;
    }>;
    remove(h: any, id: string): Promise<{
        id: string;
        itemId: string | null;
        qty: number | null;
        unit: import(".prisma/client").$Enums.Unit | null;
        listId: string;
        customText: string | null;
        neededBy: Date | null;
        checked: boolean;
        source: string | null;
    }>;
}
