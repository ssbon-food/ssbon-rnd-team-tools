-- 제품 모니터링: 품목 · 그룹 순서 (드래그로 바꾼 순서를 팀이 함께 봐요) — 여러 번 실행해도 안전
alter table public.review_products add column if not exists mon_sort integer;

create table if not exists public.review_mon_groups (
  name        text primary key,
  sort        integer not null default 0,
  updated_at  timestamptz not null default now()
);
alter table public.review_mon_groups enable row level security;
grant select, insert, update, delete on public.review_mon_groups to authenticated;
drop policy if exists rmg_member on public.review_mon_groups;
create policy rmg_member on public.review_mon_groups for all to authenticated
  using (public.ssbon_is_member()) with check (public.ssbon_is_member());

notify pgrst, 'reload schema';
