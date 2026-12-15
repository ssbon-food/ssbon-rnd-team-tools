-- 리뷰 수집함: 그룹(review_projects) 순서와 그룹 안 품목 순서 (끌어서 옮기기)
alter table public.review_projects add column if not exists sort integer;
alter table public.review_products add column if not exists src_sort integer;

notify pgrst, 'reload schema';
