import { neon } from "@neondatabase/serverless";

type SqlTag = ReturnType<typeof neon>;

let cachedSql: SqlTag | null = null;

export function getSql(): SqlTag {
  if (cachedSql) return cachedSql;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  cachedSql = neon(databaseUrl);
  return cachedSql;
}

export const sql: SqlTag = ((strings: TemplateStringsArray, ...values: unknown[]) => {
  return getSql()(strings, ...values);
}) as SqlTag;
