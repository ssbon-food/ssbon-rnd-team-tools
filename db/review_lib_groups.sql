-- 보고서 보관함 그룹 (품목 모니터링 그룹과 별개 · 사람마다 따로)
alter table public.review_analyses add column if not exists lib_group text;
alter table public.review_analyses add column if not exists lib_sort integer;

create table if not exists public.review_lib_groups (
  user_id     uuid not null default auth.uid(),
  name        text not null,
  sort        integer not null default 0,
  updated_at  timestamptz not null default now(),
  primary key (user_id, name)
);
alter table public.review_lib_groups enable row level security;
grant select, insert, update, delete on public.review_lib_groups to authenticated;
drop policy if exists rlg_own on public.review_lib_groups;
create policy rlg_own on public.review_lib_groups for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

notify pgrst, 'reload schema';
