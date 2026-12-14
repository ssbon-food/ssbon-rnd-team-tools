-- =====================================================================
-- 제품 모니터링: 품목에 '자사 제품' 구분 추가
--   is_own = true  → 제품 모니터링(자사 제품)에 보여요
--   is_own = false → 리뷰 수집함(경쟁 제품 · 출시 전 조사)에 보여요
-- Supabase SQL Editor에 한 번 실행하세요. (여러 번 실행해도 안전)
-- =====================================================================
alter table public.review_products add column if not exists is_own boolean not null default false;

-- 처음 한 번: 지금 있는 품목 중 자사 제품으로 보이는 것을 자사로 표시
--   ① 이미 모니터링 보고서를 만든 품목
--   ② 이름이 '본 ', '본죽', '[본'으로 시작하는 품목 (예: 본 뼈없는 갈비찜)
--   틀린 건 화면의 품목 [설정 → 옮기기]로 바로 고칠 수 있어요.
update public.review_products p set is_own = true
 where not p.is_own
   and ( exists (select 1 from public.review_analyses a where a.kind = 'monitor' and a.product_id = p.id)
         or p.name ~ '^\s*(본\s|본죽|\[본)' );

notify pgrst, 'reload schema';

-- 확인용: 자사로 표시된 품목
select name, is_own from public.review_products order by is_own desc, name;
