-- 주보 암송말씀 자동 저장용 열 추가 (Supabase SQL Editor 에서 한 번 실행)
alter table sermons add column if not exists memory text;
alter table sermons add column if not exists memory_ref text;
