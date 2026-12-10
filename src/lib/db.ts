import { neon } from "@neondatabase/serverless";

type SqlTag = ReturnType<typeof neon>;

let cachedSql: SqlTag | null = null;

/** DB 없이도 실행할 수 있도록, 저장·통계 기능은 DATABASE_URL이 있을 때만 켠다. */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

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
