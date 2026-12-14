-- 리뷰 수집함: 채널의 리뷰 고유 번호(rid)로 같은 리뷰를 판별
-- 기존엔 날짜|작성자|본문이 같으면 하나로 봐서, 작성자가 가려진(abcd****) 채널에서
-- 다른 사람이 같은 날 같은 짧은 리뷰("맛있어요")를 쓰면 빠지는 문제가 있었어요.
-- · rid가 있으면 rid로 판별, 없으면(북마클릿 등) 예전 방식
-- · 예전 방식으로 이미 저장된 리뷰와는 예전 기준으로 한 번 더 비교해 중복 저장을 막아요
alter table public.review_records add column if not exists rid text;

create or replace function public.ssbon_put_reviews(v_src uuid, v_ch text, p_rows jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare v_before int; v_after int;
begin
  select count(*) into v_before from public.review_records where source_id = v_src;
  insert into public.review_records(source_id, hash, rid, channel, review_date, rating, author, purchase_option, title, content, note)
  select v_src, x.h, x.rid, coalesce(nullif(x.r->>'channel',''), v_ch), x.r->>'date', x.r->>'rating', x.r->>'author', x.r->>'option', x.r->>'title', x.r->>'content', x.r->>'note'
    from (
      select r, nullif(r->>'rid','') rid,
             md5(coalesce(r->>'date','')||'|'||coalesce(r->>'author','')||'|'||regexp_replace(coalesce(r->>'title','')||coalesce(r->>'content',''),'\s+','','g')) oh,
             case when coalesce(r->>'rid','') <> '' then md5('rid|'||(r->>'rid'))
                  else md5(coalesce(r->>'date','')||'|'||coalesce(r->>'author','')||'|'||regexp_replace(coalesce(r->>'title','')||coalesce(r->>'content',''),'\s+','','g')) end h
        from jsonb_array_elements(coalesce(p_rows,'[]'::jsonb)) r
    ) x
   where (coalesce(x.r->>'content','') <> '' or coalesce(x.r->>'rating','') <> '')
     and not (x.rid is not null and exists (select 1 from public.review_records e where e.source_id = v_src and e.rid is null and e.hash = x.oh))
  on conflict (source_id, hash) do nothing;
  select count(*) into v_after from public.review_records where source_id = v_src;
  return v_after - v_before;
end;
$$;
revoke all on function public.ssbon_put_reviews(uuid,text,jsonb) from public, anon, authenticated;

create or replace function public.ssbon_ingest_reviews(p_token text, p_channel text, p_product text, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_src uuid; v_n int; v_total int;
  v_ch text := coalesce(nullif(trim(p_channel),''),'기타');
  v_pr text := coalesce(nullif(trim(p_product),''),'(상품명 없음)');
begin
  if p_token is null or p_token <> coalesce((select v from public.app_settings where k = 'ingest_token'),'#none#') then
    raise exception 'invalid ingest token';
  end if;
  insert into public.review_sources(channel, product_name) values (v_ch, v_pr) on conflict (channel, product_name) do nothing;
  select id into v_src from public.review_sources where channel = v_ch and product_name = v_pr;
  v_n := public.ssbon_put_reviews(v_src, v_ch, p_rows);
  select count(*) into v_total from public.review_records where source_id = v_src;
  update public.review_sources set review_count = v_total, last_ingest_at = now(), last_added = v_n where id = v_src;
  return jsonb_build_object('source_id', v_src, 'added', v_n, 'duplicates', jsonb_array_length(coalesce(p_rows,'[]'::jsonb)) - v_n, 'total', v_total);
end;
$$;
revoke all on function public.ssbon_ingest_reviews(text,text,text,jsonb) from public;
grant execute on function public.ssbon_ingest_reviews(text,text,text,jsonb) to anon, authenticated;

create or replace function public.ssbon_collect_reviews(
  p_channel text, p_product text, p_rows jsonb,
  p_source uuid default null, p_url text default null, p_first boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_src uuid; v_ch text; v_n int; v_total int;
  v_pr text := coalesce(nullif(trim(p_product),''),'(상품명 없음)');
  v_url text := nullif(trim(coalesce(p_url,'')),'');
begin
  if not public.ssbon_is_member() then raise exception 'not allowed'; end if;
  if p_source is not null then
    select id, channel into v_src, v_ch from public.review_sources where id = p_source;
    if v_src is null then raise exception 'source not found'; end if;
  else
    v_ch := coalesce(nullif(trim(p_channel),''),'기타');
    if v_url is not null then
      select id into v_src from public.review_sources where url = v_url order by created_at limit 1;
    end if;
    if v_src is null then
      insert into public.review_sources(channel, product_name, url) values (v_ch, v_pr, v_url)
        on conflict (channel, product_name) do nothing;
      select id into v_src from public.review_sources where channel = v_ch and product_name = v_pr;
    end if;
    select channel into v_ch from public.review_sources where id = v_src;
  end if;
  if v_url is not null then
    update public.review_sources set url = v_url where id = v_src and (url is null or url = '');
  end if;
  v_n := public.ssbon_put_reviews(v_src, v_ch, p_rows);
  select count(*) into v_total from public.review_records where source_id = v_src;
  update public.review_sources
     set review_count = v_total, last_ingest_at = now(),
         last_added = case when p_first then v_n else last_added + v_n end
   where id = v_src;
  return jsonb_build_object('source_id', v_src, 'added', v_n,
    'duplicates', jsonb_array_length(coalesce(p_rows,'[]'::jsonb)) - v_n, 'total', v_total);
end;
$$;
revoke all on function public.ssbon_collect_reviews(text,text,jsonb,uuid,text,boolean) from public, anon;
grant execute on function public.ssbon_collect_reviews(text,text,jsonb,uuid,text,boolean) to authenticated;
