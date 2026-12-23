-- Run once: `npm run db:setup`, or paste into the Neon SQL Editor.
-- No names, emails or IP addresses. Only the day is stored, not the time.
create table if not exists responses (
  id          uuid primary key,
  role        text not null check (role in ('student', 'parent', 'teacher')),
  lang        text not null check (lang in ('en', 'hi')),
  consent     text not null check (consent in ('adult', 'guardian')),
  source      text,
  answers     jsonb not null,
  created_on  date not null default current_date
);
create index if not exists responses_role_idx on responses (role, created_on);
