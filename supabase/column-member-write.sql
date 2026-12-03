-- 다산칼럼·교우소식·중보기도: 회원(member·admin)이면 누구나 글쓰기, 본인 글만 수정·삭제 (관리자는 기존 정책으로 전부 가능)
drop policy if exists "member column insert" on public.posts;
drop policy if exists "member column update" on public.posts;
drop policy if exists "member column delete" on public.posts;
create policy "member column insert" on public.posts for insert
  with check (category in ('다산칼럼', '교우소식', '중보기도') and author_id = auth.uid() and public.my_role() in ('member', 'admin'));
create policy "member column update" on public.posts for update
  using (category in ('다산칼럼', '교우소식', '중보기도') and author_id = auth.uid())
  with check (category in ('다산칼럼', '교우소식', '중보기도') and author_id = auth.uid());
create policy "member column delete" on public.posts for delete
  using (category in ('다산칼럼', '교우소식', '중보기도') and author_id = auth.uid());

-- 칼럼 사진: 회원은 photos 저장소의 column/ 폴더에만 올리기 가능
drop policy if exists "photos member column insert" on storage.objects;
create policy "photos member column insert" on storage.objects for insert
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = 'column' and public.my_role() in ('member', 'admin'));
