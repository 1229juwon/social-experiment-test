-- 트롤리 실험 결과 저장소 (PostgreSQL / Neon)
-- 적용: npm run db:init   (DATABASE_URL 필요, 여러 번 실행해도 안전)

CREATE SCHEMA IF NOT EXISTS neondb;

CREATE TABLE IF NOT EXISTS neondb.test_results (
  id          uuid        PRIMARY KEY,
  top_axis    text        NOT NULL,          -- 1위 윤리 축 (utilitarian, deontological, ...)
  percentages jsonb       NOT NULL,          -- 축별 비율, 합계 100
  title       text        NOT NULL,          -- 성향 유형 이름
  description text        NOT NULL,
  analysis    jsonb       NOT NULL,          -- AI 해석 결과
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 홈 화면 커뮤니티 카드: 최근 결과 조회, 축별 집계
CREATE INDEX IF NOT EXISTS test_results_created_at_idx ON neondb.test_results (created_at DESC);
CREATE INDEX IF NOT EXISTS test_results_top_axis_idx ON neondb.test_results (top_axis);
