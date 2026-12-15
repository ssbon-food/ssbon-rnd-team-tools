-- 보고서 보관함 그룹을 팀 공통으로 (사람별 → 팀 전체가 같은 그룹 · 같은 배치)
-- 1) 사람별 그룹 테이블이 있으면 옮겨 담고 정리
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='review_lib_groups' and column_name='user_id') then
    alter table public.review_lib_groups rename to review_lib_groups_user;
  end if;
end $$;

create table if not exists public.review_lib_groups (
  name        text primary key,
  sort        integer not null default 0,
  updated_at  timestamptz not null default now()
);

-- 2) 품목별 보관함 그룹 · 순서 (pk = 품목 id, 품목이 없으면 'n:품목명')
create table if not exists public.review_lib_items (
  pk          text primary key,
  lib_group   text not null default '',
  sort        integer not null default 0,
  updated_at  timestamptz not null default now()
);

do $$ begin
  if to_regclass('public.review_lib_groups_user') is not null then
    insert into public.review_lib_groups(name, sort)
      select name, min(sort) from public.review_lib_groups_user group by name
      on conflict (name) do nothing;
    drop table public.review_lib_groups_user;
  end if;
end $$;

insert into public.review_lib_items(pk, lib_group, sort)
  select distinct on (pk) pk, lib_group, coalesce(lib_sort, 0)
  from (select coalesce(product_id::text, 'n:' || coalesce(product_name, '')) as pk, lib_group, lib_sort, created_at
        from public.review_analyses where lib_group is not null) x
  order by pk, created_at desc
on conflict (pk) do nothing;

alter table public.review_lib_groups enable row level security;
alter table public.review_lib_items enable row level security;
grant select, insert, update, delete on public.review_lib_groups to authenticated;
grant select, insert, update, delete on public.review_lib_items to authenticated;
drop policy if exists rlg_own on public.review_lib_groups;
drop policy if exists rlg_member on public.review_lib_groups;
create policy rlg_member on public.review_lib_groups for all to authenticated
  using (public.ssbon_is_member()) with check (public.ssbon_is_member());
drop policy if exists rli_member on public.review_lib_items;
create policy rli_member on public.review_lib_items for all to authenticated
  using (public.ssbon_is_member()) with check (public.ssbon_is_member());

notify pgrst, 'reload schema';
