/* db/schema.sql을 DATABASE_URL의 데이터베이스에 적용한다. 여러 번 실행해도 안전하다(IF NOT EXISTS).
   사용: npm run db:init            # 적용
         npm run db:init -- --dry-run  # 실행할 구문만 출력 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

for (const envFile of [".env.local", ".env"]) {
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

function readStatements(): string[] {
  const schema = readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  return schema
    .split("\n")
    .map((line) => line.replace(/--.*$/, "").trimEnd())
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function main() {
  const statements = readStatements();

  if (process.argv.includes("--dry-run")) {
    statements.forEach((statement) => console.log(`${statement};\n`));
    console.log(`(dry run) ${statements.length}개 구문`);
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL이 설정되지 않았습니다. .env를 확인하세요.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  for (const statement of statements) {
    await sql.query(statement);
    console.log(`✓ ${statement.split("\n")[0]}`);
  }
  console.log(`스키마 적용 완료 (${statements.length}개 구문)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
