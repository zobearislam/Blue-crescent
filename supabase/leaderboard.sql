create extension if not exists http with schema extensions;
create extension if not exists pg_cron;
create table if not exists public.quiz_keys(key text primary key);
alter table public.quiz_keys enable row level security;
create or replace function public.refresh_quiz_keys() returns void language plpgsql security definer set search_path='' as $$
declare r extensions.http_response;
begin
  r := extensions.http_get('https://zobearislam.github.io/Blue-crescent/lessons/index.json');
  if r.status = 200 then
    insert into public.quiz_keys select regexp_replace(p,'^lessons/(.*)/quiz\.json$','\1')
    from jsonb_array_elements_text(r.content::jsonb->'paths') p where p like '%/quiz.json' on conflict do nothing;
  end if;
end $$;
create or replace function public.score_progress() returns trigger language plpgsql security definer set search_path='' as $$
declare n int;
begin
  select count(*) into n from jsonb_each(case when jsonb_typeof(new.done)='object' then new.done else '{}'::jsonb end) d
  join public.quiz_keys k on k.key=d.key where d.value='true'::jsonb;
  insert into public.leaderboard_stats as l(user_id,xp,lessons_completed,streak,updated_at) values(new.user_id,n*10,n,1,now())
  on conflict(user_id) do update set xp=excluded.xp, lessons_completed=excluded.lessons_completed, updated_at=now(),
    streak=case when l.updated_at::date=current_date then greatest(l.streak,1) when l.updated_at::date=current_date-1 then l.streak+1 else 1 end;
  return new;
end $$;
revoke execute on function public.refresh_quiz_keys(), public.score_progress() from public, anon, authenticated;
select public.refresh_quiz_keys();
select cron.schedule('refresh-quiz-keys','17 * * * *','select public.refresh_quiz_keys()');
do $$ begin if not exists(select 1 from public.quiz_keys) then raise exception 'no quiz keys loaded'; end if; end $$;
drop trigger if exists score_progress on public.progress;
create trigger score_progress after insert or update on public.progress for each row execute function public.score_progress();
drop policy if exists "Users can insert their own leaderboard stats" on public.leaderboard_stats;
drop policy if exists "Users can update their own leaderboard stats" on public.leaderboard_stats;
update public.progress set done=done;
