-- 제품 모니터링: 품목 그룹 (예: 죽, 찜·탕) — 여러 번 실행해도 안전
alter table public.review_products add column if not exists mon_group text;
notify pgrst, 'reload schema';
