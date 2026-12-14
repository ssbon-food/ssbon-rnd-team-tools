-- =====================================================================
-- 리뷰 수집함: '조사' 단위로 묶기 + 비교 보고서
--   조사(review_projects) 하나에 경쟁 품목 여러 개(review_products.project_id)
--   own_product_id  = 비교 대상 자사 품목
--   keyword_set_id  = 조사 품목들에 같이 쓰는 키워드 사전
--   cmp_id          = 마지막으로 만든 비교 보고서(review_comparisons)
--   archived        = 종료한 조사(목록에서 접어 둠)
-- Supabase SQL Editor에 한 번 실행하세요. (여러 번 실행해도 안전)
-- =====================================================================
create table if not exists public.review_projects (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  note            text,
  own_product_id  uuid references public.review_products(id) on delete set null,
  keyword_set_id  uuid,
  cmp_id          uuid,
  archived        boolean not null default false,
  created_by      uuid default auth.uid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.review_products add column if not exists project_id uuid references public.review_projects(id) on delete set null;
create index if not exists review_products_project_idx on public.review_products(project_id);

alter table public.review_projects enable row level security;
grant select, insert, update, delete on public.review_projects to authenticated;
drop policy if exists rp_member on public.review_projects;
create policy rp_member on public.review_projects for all to authenticated
  using (public.ssbon_is_member()) with check (public.ssbon_is_member());

notify pgrst, 'reload schema';
