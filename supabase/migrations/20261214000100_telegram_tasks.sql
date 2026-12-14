create table public.telegram_connections (
  user_id uuid primary key references auth.users on delete cascade,
  telegram_user_id bigint unique not null
);
create table public.telegram_link_codes (
  user_id uuid primary key references auth.users on delete cascade,
  digest text unique not null,
  expires_at timestamptz not null
);
create table public.telegram_task_receipts (
  user_id uuid not null references auth.users on delete cascade,
  update_id bigint not null,
  primary key (user_id, update_id)
);
alter table public.telegram_connections enable row level security;
alter table public.telegram_link_codes enable row level security;
alter table public.telegram_task_receipts enable row level security;
revoke all on public.telegram_connections, public.telegram_link_codes, public.telegram_task_receipts from public, anon, authenticated;
grant select, insert, update, delete on public.telegram_connections, public.telegram_link_codes, public.telegram_task_receipts to service_role;

create function public.consume_telegram_link(p_digest text, p_telegram_id bigint)
returns boolean language plpgsql set search_path = '' as $$
declare owner_id uuid;
begin
  delete from public.telegram_link_codes where digest = p_digest and expires_at > now()
    returning user_id into owner_id;
  if owner_id is null then return false; end if;

  insert into public.telegram_connections (user_id, telegram_user_id)
    values (owner_id, p_telegram_id) on conflict do nothing;
  return exists (
    select 1 from public.telegram_connections
    where user_id = owner_id and telegram_user_id = p_telegram_id
  );
end;
$$;

create function public.create_telegram_task(p_telegram_id bigint, p_update_id bigint, p_title text, p_due_date date)
returns boolean language plpgsql set search_path = '' as $$
declare owner_id uuid;
begin
  if p_title is null or length(trim(p_title)) not between 1 and 300 then return false; end if;

  select user_id into owner_id from public.telegram_connections
    where telegram_user_id = p_telegram_id for share;
  if owner_id is null then return false; end if;

  insert into public.telegram_task_receipts (user_id, update_id)
    values (owner_id, p_update_id) on conflict do nothing;
  if found then
    insert into public.todos (user_id, title, due_date) values (owner_id, trim(p_title), p_due_date);
  end if;
  return true;
end;
$$;
revoke all on function public.consume_telegram_link(text,bigint) from public,anon,authenticated;
revoke all on function public.create_telegram_task(bigint,bigint,text,date) from public,anon,authenticated;
grant execute on function public.consume_telegram_link(text,bigint) to service_role;
grant execute on function public.create_telegram_task(bigint,bigint,text,date) to service_role;
