-- Suggestions board (applied to Supabase as migration add_suggestions_board)
create table if not exists public.suggestions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null default 'Moon learner',
  body text not null check (char_length(btrim(body)) between 3 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists suggestions_created_idx on public.suggestions(created_at desc);
alter table public.suggestions enable row level security;
revoke all on public.suggestions from anon, authenticated;
grant select on public.suggestions to anon, authenticated;
grant insert (body) on public.suggestions to authenticated;
grant delete on public.suggestions to authenticated;
create or replace function public.suggestions_before_insert() returns trigger language plpgsql security definer set search_path='' as $$
declare nm text; recent int;
begin
  new.user_id := auth.uid();
  if new.user_id is null then raise exception 'Sign in to post a suggestion'; end if;
  new.body := btrim(new.body);
  nm := coalesce(nullif(btrim(auth.jwt()->'user_metadata'->>'full_name'),''), nullif(btrim(auth.jwt()->'user_metadata'->>'name'),''), nullif(btrim(auth.jwt()->'user_metadata'->>'user_name'),''), 'Moon learner');
  new.display_name := left(split_part(nm,' ',1),30);
  select count(*) into recent from public.suggestions where user_id=new.user_id and created_at > now()-interval '1 hour';
  if recent >= 5 then raise exception 'Too many suggestions, please try again later'; end if;
  return new;
end $$;
revoke execute on function public.suggestions_before_insert() from public, anon, authenticated;
drop trigger if exists suggestions_before_insert on public.suggestions;
create trigger suggestions_before_insert before insert on public.suggestions for each row execute function public.suggestions_before_insert();
drop policy if exists "Suggestions are publicly readable" on public.suggestions;
create policy "Suggestions are publicly readable" on public.suggestions for select to anon, authenticated using (not hidden);
drop policy if exists "Signed-in users can post suggestions" on public.suggestions;
create policy "Signed-in users can post suggestions" on public.suggestions for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can delete own suggestions" on public.suggestions;
create policy "Users can delete own suggestions" on public.suggestions for delete to authenticated using (auth.uid() = user_id);
