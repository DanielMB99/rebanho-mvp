import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Colocamos a URL direto aqui para evitar qualquer erro de leitura do .env
    url: "postgresql://postgres.zsjcailocvrgpuvtgykg:DDVAgrologix@aws-2-us-east-1.pooler.supabase.com:5432/postgres?pgbouncer=true",
  },
});