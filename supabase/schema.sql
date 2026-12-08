
create table if not exists public.spins (
  record_id text primary key,
  count bigint not null default 0
);
insert into public.spins(record_id) values ('bracket'),('sold'),('boulder'),('ey'),('mayflower'),('thirty'),('montana')
on conflict do nothing;

create table if not exists public.pressings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 48),
  month smallint not null check (month between 1 and 12),
  theme text not null check (theme ~ '^[a-z0-9-]{1,24}$'),
  sleeve text not null check (sleeve ~ '^[a-z0-9-]{1,24}$'),
  created_at timestamptz not null default now(),
  flags int not null default 0,
  hidden boolean not null default false
);
create index if not exists pressings_created_idx on public.pressings (created_at desc);

alter table public.spins enable row level security;
alter table public.pressings enable row level security;

drop policy if exists spins_read on public.spins;
create policy spins_read on public.spins for select to anon, authenticated using (true);
drop policy if exists pressings_read on public.pressings;
create policy pressings_read on public.pressings for select to anon, authenticated using (hidden = false);

revoke all on public.spins from anon, authenticated;
revoke all on public.pressings from anon, authenticated;
grant select on public.spins to anon, authenticated;
grant select on public.pressings to anon, authenticated;

create or replace function public.spin(p_record text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  update public.spins set count = count + 1 where record_id = p_record returning count into v;
  if v is null then raise exception 'unknown record'; end if;
  return v;
end $$;

create or replace function public.press(p_title text, p_month int, p_theme text, p_sleeve text)
returns json language plpgsql security definer set search_path = public as $$
declare t text; r public.pressings; recent int; total int;
begin
  t := regexp_replace(coalesce(p_title,''), '[[:cntrl:]]', '', 'g');
  t := btrim(regexp_replace(t, '\s+', ' ', 'g'));
  if char_length(t) < 2 or char_length(t) > 48 then raise exception 'title must be 2 to 48 characters'; end if;
  if t ~* '(https?:|www\.|\.com|\.net|\.org|\.io|@|[0-9]{3}[ ().-]{0,2}[0-9]{3}[ .-]?[0-9]{4})' then raise exception 'no links or contact details'; end if;
  if t ~* '(fuck|shit|bitch|cunt|nigg|\m(fag|faggot|rape|raped|rapist|whore|slut|dick|pussy|retard|retarded|kike|spic|chink)s?\M|asshole)' then raise exception 'please keep it friendly'; end if;
  if p_month is null or p_month < 1 or p_month > 12 then raise exception 'bad month'; end if;
  select count(*) into recent from public.pressings where created_at > now() - interval '1 minute';
  if recent >= 30 then raise exception 'the plant is busy, try again in a minute'; end if;
  select count(*) into total from public.pressings;
  if total >= 5000 then raise exception 'the crate is full'; end if;
  insert into public.pressings(title, month, theme, sleeve) values (t, p_month, p_theme, p_sleeve) returning * into r;
  return json_build_object('id', r.id, 'title', r.title, 'month', r.month, 'theme', r.theme, 'sleeve', r.sleeve, 'created_at', r.created_at);
end $$;

create or replace function public.flag(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.pressings set flags = flags + 1, hidden = (flags + 1 >= 3) where id = p_id;
end $$;

revoke all on function public.spin(text) from public;
revoke all on function public.press(text,int,text,text) from public;
revoke all on function public.flag(uuid) from public;
grant execute on function public.spin(text) to anon, authenticated;
grant execute on function public.press(text,int,text,text) to anon, authenticated;
grant execute on function public.flag(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
