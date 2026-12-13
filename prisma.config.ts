import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Credentials live outside the code: .env.local (git-ignored), falling back to .env.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
