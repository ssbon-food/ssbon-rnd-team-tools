-- 리뷰 수집함: 북마클릿으로 추출한 리뷰를 판매페이지(상품×채널)별로 누적 저장
create table if not exists public.review_sources (
  id              uuid primary key default gen_random_uuid(),
  channel         text not null,                 -- 북마클릿이 보낸 채널(쿠팡, 컬리, 네이버 …)
  product_name    text not null,                 -- 판매페이지에서 추출된 상품명
  label           text,                          -- 표시 이름(선택)
  url             text,                          -- 판매페이지 주소(선택)
  product_id      uuid,                          -- 연결 품목(review_products)
  keyword_set_id  uuid,                          -- 연결 키워드 사전(review_keyword_sets)
  review_count    int not null default 0,
  last_ingest_at  timestamptz,
  last_added      int not null default 0,        -- 마지막 수집 때 새로 들어온 건수
  created_at      timestamptz not null default now(),
  unique (channel, product_name)
);

create table if not exists public.review_records (
  id            bigserial primary key,
  source_id     uuid not null references public.review_sources(id) on delete cascade,
  hash          text not null,                   -- 같은 리뷰 판별(날짜|작성자|본문)
  channel       text,
  review_date   text,
  rating        text,
  author        text,
  purchase_option text,
  title         text,
  content       text,
  note          text,
  collected_at  timestamptz not null default now(),
  unique (source_id, hash)
);
create index if not exists review_records_src_idx on public.review_records(source_id, review_date desc);

-- 팀원(활성·승인됨) 여부
create or replace function public.ssbon_is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users u where u.id = auth.uid() and u.is_active and u.role <> 'pending');
$$;
grant execute on function public.ssbon_is_member() to authenticated;

alter table public.review_sources enable row level security;
alter table public.review_records enable row level security;
grant select, insert, update, delete on public.review_sources to authenticated;
grant select, delete on public.review_records to authenticated;
grant usage, select on sequence public.review_records_id_seq to authenticated;

drop policy if exists rs_member on public.review_sources;
create policy rs_member on public.review_sources for all to authenticated
  using (public.ssbon_is_member()) with check (public.ssbon_is_member());
drop policy if exists rr_member_select on public.review_records;
create policy rr_member_select on public.review_records for select to authenticated using (public.ssbon_is_member());
drop policy if exists rr_admin_delete on public.review_records;
create policy rr_admin_delete on public.review_records for delete to authenticated using (public.ssbon_is_admin());

-- 북마클릿(Apps Script)이 호출하는 수집 함수: 관리자가 발급한 연결 토큰으로만 동작
create or replace function public.ssbon_ingest_reviews(p_token text, p_channel text, p_product text, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_src uuid; v_before int; v_after int; v_total int;
  v_ch text := coalesce(nullif(trim(p_channel),''),'기타');
  v_pr text := coalesce(nullif(trim(p_product),''),'(상품명 없음)');
begin
  if p_token is null or p_token <> coalesce((select v from public.app_settings where k = 'ingest_token'),'#none#') then
    raise exception 'invalid ingest token';
  end if;
  insert into public.review_sources(channel, product_name) values (v_ch, v_pr)
    on conflict (channel, product_name) do nothing;
  select id into v_src from public.review_sources where channel = v_ch and product_name = v_pr;
  select count(*) into v_before from public.review_records where source_id = v_src;
  insert into public.review_records(source_id, hash, channel, review_date, rating, author, purchase_option, title, content, note)
  select v_src,
         md5(coalesce(r->>'date','')||'|'||coalesce(r->>'author','')||'|'||regexp_replace(coalesce(r->>'title','')||coalesce(r->>'content',''),'\s+','','g')),
         coalesce(nullif(r->>'channel',''), v_ch), r->>'date', r->>'rating', r->>'author', r->>'option', r->>'title', r->>'content', r->>'note'
    from jsonb_array_elements(coalesce(p_rows,'[]'::jsonb)) r
   where coalesce(r->>'content','') <> '' or coalesce(r->>'rating','') <> ''
  on conflict (source_id, hash) do nothing;
  select count(*) into v_after from public.review_records where source_id = v_src;
  update public.review_sources set review_count = v_after, last_ingest_at = now(), last_added = v_after - v_before where id = v_src;
  return jsonb_build_object('source_id', v_src, 'added', v_after - v_before, 'duplicates', jsonb_array_length(coalesce(p_rows,'[]'::jsonb)) - (v_after - v_before), 'total', v_after);
end;
$$;
revoke all on function public.ssbon_ingest_reviews(text,text,text,jsonb) from public;
grant execute on function public.ssbon_ingest_reviews(text,text,text,jsonb) to anon, authenticated;
