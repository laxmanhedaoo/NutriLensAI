// Loads the reference food table and the demo user into the database.
// Safe to run repeatedly: ids are derived from stable slugs, rows are upserted.
import { readFileSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { FoodListSchema } from "../src/domain/schemas";
import { DEMO_USER_ID, foodIdFromSlug, portionIdFromSlug } from "../src/lib/ids";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  try {
    const file = path.join(process.cwd(), "public/data/foods.json");
    const foods = FoodListSchema.parse(JSON.parse(readFileSync(file, "utf8")));

    for (const f of foods) {
      const id = foodIdFromSlug(f.id);
      const data = {
        name: f.name,
        aliases: f.aliases,
        region: f.region ?? null,
        calories_per_100g: f.calories_per_100g,
        protein_per_100g: f.protein_per_100g,
        carbs_per_100g: f.carbs_per_100g,
        fat_per_100g: f.fat_per_100g,
        fibre_per_100g: f.fibre_per_100g,
        data_source: f.data_source,
      };
      await prisma.food.upsert({ where: { id }, create: { id, ...data }, update: data });

      for (const p of f.portions) {
        const pid = portionIdFromSlug(p.id);
        const pdata = { food_id: id, unit: p.unit, grams_per_unit: p.grams_per_unit };
        await prisma.foodPortion.upsert({ where: { id: pid }, create: { id: pid, ...pdata }, update: pdata });
      }
    }

    const demoId = DEMO_USER_ID;
    await prisma.user.upsert({
      where: { id: demoId },
      create: { id: demoId, name: "Demo user", email: "demo@nutrilens.local" },
      update: {},
    });

    const [foodCount, portionCount] = await Promise.all([prisma.food.count(), prisma.foodPortion.count()]);
    console.log(`Seeded ${foodCount} foods, ${portionCount} portions, demo user ${demoId}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
