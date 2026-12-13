-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "food_preference" TEXT,
    "home_region" TEXT,
    "age" INTEGER,
    "height_cm" DECIMAL(5,1),
    "weight_kg" DECIMAL(5,1),
    "activity_level" TEXT,
    "goal" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "foods" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "region" TEXT,
    "calories_per_100g" DECIMAL(7,2) NOT NULL,
    "protein_per_100g" DECIMAL(7,2) NOT NULL,
    "carbs_per_100g" DECIMAL(7,2) NOT NULL,
    "fat_per_100g" DECIMAL(7,2) NOT NULL,
    "fibre_per_100g" DECIMAL(7,2) NOT NULL,
    "data_source" TEXT NOT NULL,

    CONSTRAINT "foods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_portions" (
    "id" UUID NOT NULL,
    "food_id" UUID NOT NULL,
    "unit" TEXT NOT NULL,
    "grams_per_unit" DECIMAL(7,2) NOT NULL,

    CONSTRAINT "food_portions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meals" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "photo_url" TEXT NOT NULL,
    "meal_type" TEXT NOT NULL,
    "eaten_at" TIMESTAMPTZ(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meal_items" (
    "id" UUID NOT NULL,
    "meal_id" UUID NOT NULL,
    "food_id" UUID,
    "label" TEXT NOT NULL,
    "portion_id" UUID,
    "quantity" DECIMAL(6,2) NOT NULL,
    "estimated_grams" DECIMAL(8,2),
    "confidence" DECIMAL(4,3),
    "is_user_edited" BOOLEAN NOT NULL DEFAULT false,
    "calories" DECIMAL(8,2),
    "protein_g" DECIMAL(7,2),
    "carbs_g" DECIMAL(7,2),
    "fat_g" DECIMAL(7,2),
    "fibre_g" DECIMAL(7,2),

    CONSTRAINT "meal_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "foods_name_key" ON "foods"("name");

-- CreateIndex
CREATE UNIQUE INDEX "food_portions_food_id_unit_key" ON "food_portions"("food_id", "unit");

-- CreateIndex
CREATE INDEX "meals_user_id_eaten_at_idx" ON "meals"("user_id", "eaten_at");

-- CreateIndex
CREATE INDEX "meal_items_meal_id_idx" ON "meal_items"("meal_id");

-- AddForeignKey
ALTER TABLE "food_portions" ADD CONSTRAINT "food_portions_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meals" ADD CONSTRAINT "meals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_portion_id_fkey" FOREIGN KEY ("portion_id") REFERENCES "food_portions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
