import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Definida no .env (ou pelo compose.yaml). Nunca coloque a URL aqui.
    url: process.env.DATABASE_URL ?? "",
  },
});
