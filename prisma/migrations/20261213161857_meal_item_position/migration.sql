-- DropIndex
DROP INDEX "meal_items_meal_id_idx";

-- AlterTable
ALTER TABLE "meal_items" ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "meal_items_meal_id_position_idx" ON "meal_items"("meal_id", "position");
