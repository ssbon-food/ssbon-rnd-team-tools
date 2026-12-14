-- 리뷰 수집함: 확장 프로그램(순수본 리뷰 수집기)이 가져온 리뷰를 로그인한 팀원이 직접 저장
-- p_source가 있으면 그 수집함에, 없으면 같은 판매페이지 주소 → 같은 채널·상품명 순으로 찾고 없으면 새로 만들어요.
-- 리뷰가 많으면 나눠서 보내요: 첫 묶음은 p_first=true, 이어지는 묶음은 false (새 리뷰 건수를 이어서 더함)
create or replace function public.ssbon_collect_reviews(
  p_channel text, p_product text, p_rows jsonb,
  p_source uuid default null, p_url text default null, p_first boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_src uuid; v_ch text; v_before int; v_after int; v_n int;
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

  select count(*) into v_before from public.review_records where source_id = v_src;
  insert into public.review_records(source_id, hash, channel, review_date, rating, author, purchase_option, title, content, note)
  select v_src,
         md5(coalesce(r->>'date','')||'|'||coalesce(r->>'author','')||'|'||regexp_replace(coalesce(r->>'title','')||coalesce(r->>'content',''),'\s+','','g')),
         coalesce(nullif(r->>'channel',''), v_ch), r->>'date', r->>'rating', r->>'author', r->>'option', r->>'title', r->>'content', r->>'note'
    from jsonb_array_elements(coalesce(p_rows,'[]'::jsonb)) r
   where coalesce(r->>'content','') <> '' or coalesce(r->>'rating','') <> ''
  on conflict (source_id, hash) do nothing;
  select count(*) into v_after from public.review_records where source_id = v_src;
  v_n := v_after - v_before;
  update public.review_sources
     set review_count = v_after, last_ingest_at = now(),
         last_added = case when p_first then v_n else last_added + v_n end
   where id = v_src;
  return jsonb_build_object('source_id', v_src, 'added', v_n,
    'duplicates', jsonb_array_length(coalesce(p_rows,'[]'::jsonb)) - v_n, 'total', v_after);
end;
$$;
revoke all on function public.ssbon_collect_reviews(text,text,jsonb,uuid,text,boolean) from public, anon;
grant execute on function public.ssbon_collect_reviews(text,text,jsonb,uuid,text,boolean) to authenticated;
