-- VIOLET 방명록 — Supabase의 SQL Editor에 통째로 붙여넣고 Run 한 번이면 끝이에요.

create table if not exists public.guestbook (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 20),
  message     text not null check (char_length(message) between 1 and 500),
  is_secret   boolean not null default false,
  reply       text
);

-- 방문자는 "글 쓰기"만 할 수 있어요 (답글 칸은 못 건드려요).
alter table public.guestbook enable row level security;
drop policy if exists "guests can write" on public.guestbook;
create policy "guests can write" on public.guestbook
  for insert to anon
  with check (reply is null);

-- 방문자가 읽는 목록: 비밀글은 내용이 가려진 채로 보여요.
create or replace view public.guestbook_public as
  select id, created_at, name,
         case when is_secret then null else message end as message,
         is_secret, reply
  from public.guestbook;

revoke all on public.guestbook_public from anon, authenticated;
grant select on public.guestbook_public to anon;
grant insert (name, message, is_secret) on public.guestbook to anon;
