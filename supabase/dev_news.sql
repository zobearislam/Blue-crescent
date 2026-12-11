-- Dev news and offers (applied to Supabase as migration add_dev_news_and_offers)
-- Four editable boxes shown around the site. Only users in site_admins can edit.
-- Add an admin: insert into public.site_admins(user_id) values ('<auth user id>');
create table if not exists public.site_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.site_admins where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
create table if not exists public.dev_news_and_offers(
  slot smallint primary key check (slot between 1 and 4),
  title text not null default '' check (char_length(title) <= 60),
  body text not null default '' check (char_length(body) <= 600),
  visible boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.dev_news_and_offers(slot) select g from generate_series(1,4) g on conflict do nothing;
alter table public.dev_news_and_offers enable row level security;
revoke all on public.dev_news_and_offers from anon, authenticated;
grant select on public.dev_news_and_offers to anon, authenticated;
grant update(title, body, visible) on public.dev_news_and_offers to authenticated;
create or replace function public.dev_news_touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists dev_news_touch on public.dev_news_and_offers;
create trigger dev_news_touch before update on public.dev_news_and_offers for each row execute function public.dev_news_touch();
create policy "Visible dev news is public" on public.dev_news_and_offers for select to anon, authenticated using (visible and btrim(body) <> '');
create policy "Admin can read all dev news" on public.dev_news_and_offers for select to authenticated using (public.is_admin());
create policy "Admin can edit dev news" on public.dev_news_and_offers for update to authenticated using (public.is_admin()) with check (public.is_admin());
