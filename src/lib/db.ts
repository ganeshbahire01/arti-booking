import { neon } from "@neondatabase/serverless";

// Create a SQL query function using the Neon serverless driver
// This uses HTTP-based queries which are perfect for serverless environments
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL environment variable is not set. Please configure your Neon DB connection string."
    );
  }
  return neon(databaseUrl);
}

// Helper to run a single query with error handling
export async function query<T = Record<string, unknown>>(
  sqlText: string,
  params: unknown[] = []
): Promise<T[]> {
  const sql = getDb();
  try {
    const result = await sql(sqlText, params);
    return result as T[];
  } catch (error) {
    console.error("Database query error:", error);
    console.error("Query:", sqlText);
    console.error("Params:", params);
    throw error;
  }
}
