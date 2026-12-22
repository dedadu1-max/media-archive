-- Supabase SQL Editor에서 실행하세요.
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  path text not null unique,
  type text not null check (type in ('image','video')),
  taken_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.media enable row level security;
-- 누구나 갤러리와 메타데이터를 볼 수 있음
create policy "Public can view media metadata" on public.media for select using (true);
-- 로그인한 관리자만 파일 정보 등록/삭제 가능 (관리자 계정만 생성해 사용)
-- 아래 ADMIN_EMAIL@example.com을 실제 관리자 이메일로 반드시 변경하세요.
create policy "Only admin can insert media" on public.media for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'ADMIN_EMAIL@example.com');
create policy "Only admin can delete media" on public.media for delete to authenticated
using ((auth.jwt() ->> 'email') = 'ADMIN_EMAIL@example.com');

insert into storage.buckets (id, name, public, file_size_limit)
values ('archive', 'archive', true, 524288000)
on conflict (id) do update set public = true, file_size_limit = 524288000;
create policy "Public can view archive files" on storage.objects for select using (bucket_id = 'archive');
create policy "Only admin can upload archive files" on storage.objects for insert to authenticated
with check (bucket_id = 'archive' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL@example.com');
create policy "Only admin can delete archive files" on storage.objects for delete to authenticated
using (bucket_id = 'archive' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL@example.com');
