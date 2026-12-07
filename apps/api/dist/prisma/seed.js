"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcrypt");
const prisma = new client_1.PrismaClient();
async function main() {
    const password = await bcrypt.hash('Demo@1234', 10);
    const user = await prisma.user.upsert({
        where: { email: 'demo@grocery.app' },
        update: { name: 'Demo Shopper', password },
        create: { email: 'demo@grocery.app', name: 'Demo Shopper', password },
    });
    let household = await prisma.household.findFirst({ where: { name: 'Demo Household', members: { some: { userId: user.id } } } });
    if (!household)
        household = await prisma.household.create({ data: { name: 'Demo Household', members: { create: { userId: user.id, role: client_1.Role.OWNER } } } });
    let list = await prisma.groceryList.findFirst({ where: { householdId: household.id } });
    if (!list)
        list = await prisma.groceryList.create({ data: { householdId: household.id, title: 'Main List' } });
    const samples = [
        { name: 'Amul Milk', unit: client_1.Unit.L, category: 'Dairy', min: 2, qty: 1, expiry: 1, store: 'Reliance Smart', aisle: 'Dairy' },
        { name: 'Tomatoes', unit: client_1.Unit.KG, category: 'Vegetables', min: 1, qty: 0.4, expiry: 2, store: 'Local Market', aisle: 'Produce' },
        { name: 'Parle-G', unit: client_1.Unit.PACK, category: 'Snacks', min: 2, qty: 3, expiry: 90, store: 'DMart', aisle: 'Snacks' },
        { name: 'Basmati Rice', unit: client_1.Unit.KG, category: 'Grains', min: 2, qty: 4, expiry: 240, store: 'DMart', aisle: 'Staples' },
        { name: 'Eggs', unit: client_1.Unit.PIECE, category: 'Dairy & Eggs', min: 6, qty: 5, expiry: 5, store: 'Reliance Smart', aisle: 'Dairy' },
    ];
    const itemIds = {};
    for (const s of samples) {
        let item = await prisma.item.findFirst({ where: { householdId: household.id, name: s.name } });
        if (!item)
            item = await prisma.item.create({ data: { householdId: household.id, name: s.name, defaultUnit: s.unit, minQty: s.min, category: s.category, preferredStore: s.store, preferredAisle: s.aisle } });
        itemIds[s.name] = item.id;
        const hasLot = await prisma.inventoryLot.findFirst({ where: { itemId: item.id } });
        if (!hasLot)
            await prisma.inventoryLot.create({ data: { itemId: item.id, qty: s.qty, unit: s.unit, expiryAt: new Date(Date.now() + s.expiry * 86400000) } });
        const price = await prisma.priceHistory.findFirst({ where: { itemId: item.id } });
        if (!price)
            await prisma.priceHistory.create({ data: { itemId: item.id, price: s.name === 'Amul Milk' ? 66 : s.name === 'Tomatoes' ? 40 : s.name === 'Parle-G' ? 10 : s.name === 'Basmati Rice' ? 120 : 7, store: s.store } });
    }
    if ((await prisma.groceryEntry.count({ where: { listId: list.id } })) === 0) {
        await prisma.groceryEntry.createMany({ data: [
                { listId: list.id, itemId: itemIds['Tomatoes'], qty: 1, unit: client_1.Unit.KG, source: 'manual' },
                { listId: list.id, customText: 'Dishwashing liquid', qty: 1, unit: client_1.Unit.PIECE, source: 'manual' },
            ] });
    }
    if ((await prisma.recipe.count({ where: { householdId: household.id } })) === 0) {
        await prisma.recipe.create({ data: { householdId: household.id, title: 'Tomato Egg Curry', stepsMd: '1. Sauté onion and tomatoes.\\n2. Add spices and water.\\n3. Simmer eggs in the gravy.', ingredients: { create: [
                        { name: 'Tomatoes', itemId: itemIds['Tomatoes'], qty: 0.5, unit: client_1.Unit.KG },
                        { name: 'Eggs', itemId: itemIds['Eggs'], qty: 4, unit: client_1.Unit.PIECE },
                    ] } } });
        await prisma.recipe.create({ data: { householdId: household.id, title: 'Milk Biscuit Shake', stepsMd: 'Blend chilled milk with crushed biscuits.', ingredients: { create: [
                        { name: 'Amul Milk', itemId: itemIds['Amul Milk'], qty: 0.25, unit: client_1.Unit.L },
                        { name: 'Parle-G', itemId: itemIds['Parle-G'], qty: 1, unit: client_1.Unit.PACK },
                    ] } } });
    }
}
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map