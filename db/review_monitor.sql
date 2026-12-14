-- 모니터링 보고서: 품목마다 팀 공용 보고서 하나, 새 리뷰만 더해서 분석
alter table public.review_analyses add column if not exists kind text;          -- 'monitor' = 모니터링 보고서
alter table public.review_analyses add column if not exists scope_from text;    -- 분석 범위 시작일(YYYY-MM-DD, 비면 처음부터)
alter table public.review_analyses add column if not exists scope_to text;      -- 분석 범위 종료일(비면 오늘까지 계속)
alter table public.review_analyses add column if not exists updated_at timestamptz;
alter table public.review_analysis_items add column if not exists record_id bigint; -- 수집함 리뷰(review_records.id)
create index if not exists idx_rai_analysis_row on public.review_analysis_items(analysis_id, row_no);
create unique index if not exists uq_ra_monitor_product on public.review_analyses(product_id) where kind = 'monitor';

-- 모니터링 보고서는 팀원 모두 보고·업데이트 (일반 보고서 권한은 그대로)
drop policy if exists ra_monitor on public.review_analyses;
create policy ra_monitor on public.review_analyses for all to authenticated
  using (kind = 'monitor' and public.ssbon_is_member())
  with check (kind = 'monitor' and public.ssbon_is_member());
drop policy if exists rai_monitor on public.review_analysis_items;
create policy rai_monitor on public.review_analysis_items for all to authenticated
  using (exists (select 1 from public.review_analyses a where a.id = analysis_id and a.kind = 'monitor' and public.ssbon_is_member()))
  with check (exists (select 1 from public.review_analyses a where a.id = analysis_id and a.kind = 'monitor' and public.ssbon_is_member()));
