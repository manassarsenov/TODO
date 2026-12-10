begin;
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text,
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index todos_owner_due on public.todos(user_id, due_date);
create function public.todos_set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger todos_updated before update on public.todos
for each row execute function public.todos_set_updated_at();
alter table public.todos enable row level security;
revoke all on public.todos from public, anon, authenticated;
grant select, delete on public.todos to authenticated;
grant insert (user_id,title,description,due_date) on public.todos to authenticated;
grant update (title,description,due_date,completed) on public.todos to authenticated;
create policy todos_owner on public.todos for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
commit;
