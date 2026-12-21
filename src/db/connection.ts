import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

// Disable prepared statements for Supabase Supavisor Transaction Pooler (port 6543) compatibility
const client = postgres(databaseUrl, { prepare: false });

export const db = drizzle(client, { schema });
