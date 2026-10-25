-- Demos: schema inicial (perfis, projetos, faixas, links), RLS e cota de espaço.

-- Perfis --------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  storage_limit_bytes bigint not null default 2147483648, -- 2 GB
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Projetos ------------------------------------------------------------------

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create index projects_user_id_idx on public.projects (user_id);

-- Faixas --------------------------------------------------------------------

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  position integer not null default 0,
  status text not null default 'uploading'
    check (status in ('uploading', 'processing', 'ready', 'failed')),
  failure_reason text check (failure_reason in ('invalid_audio', 'processing_error')),
  original_key text not null,
  original_ext text not null
    check (original_ext in ('mp3', 'wav', 'm4a', 'aac', 'flac', 'aif', 'aiff', 'ogg', 'opus')),
  original_mime text not null default '',
  original_size_bytes bigint not null check (original_size_bytes > 0),
  preview_key text,
  preview_size_bytes bigint,
  duration_seconds integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tracks_user_id_idx on public.tracks (user_id);
create index tracks_project_position_idx on public.tracks (project_id, position);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.tracks
  for each row execute function public.set_updated_at();

-- Links de compartilhamento -------------------------------------------------

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  token text not null unique check (char_length(token) = 22),
  track_id uuid references public.tracks (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  is_active boolean not null default true,
  allow_download boolean not null default false,
  created_at timestamptz not null default now(),
  check ((track_id is null) <> (project_id is null))
);

create unique index share_links_track_uidx on public.share_links (track_id) where track_id is not null;
create unique index share_links_project_uidx on public.share_links (project_id) where project_id is not null;
create index share_links_user_id_idx on public.share_links (user_id);

-- Espaço usado --------------------------------------------------------------

create function public.storage_used()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(original_size_bytes + coalesce(preview_size_bytes, 0)), 0)::bigint
  from public.tracks
  where user_id = auth.uid();
$$;

-- Cria a faixa conferindo a cota numa transação. A trava no perfil serializa
-- uploads simultâneos do mesmo usuário, para nenhum deles furar o limite.
create function public.create_upload(
  p_title text,
  p_ext text,
  p_mime text,
  p_size bigint,
  p_project_id uuid default null
)
returns public.tracks
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid := gen_random_uuid();
  v_limit bigint;
  v_used bigint;
  v_position integer := 0;
  v_track public.tracks;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select storage_limit_bytes into v_limit from public.profiles where id = v_uid for update;
  if v_limit is null then
    raise exception 'profile_not_found';
  end if;

  if p_project_id is not null then
    if not exists (select 1 from public.projects where id = p_project_id and user_id = v_uid) then
      raise exception 'project_not_found';
    end if;
    select coalesce(max(position) + 1, 0) into v_position from public.tracks where project_id = p_project_id;
  end if;

  select coalesce(sum(original_size_bytes + coalesce(preview_size_bytes, 0)), 0)
    into v_used from public.tracks where user_id = v_uid;
  if v_used + p_size > v_limit then
    raise exception 'quota_exceeded';
  end if;

  insert into public.tracks (
    id, user_id, project_id, title, position, status,
    original_key, original_ext, original_mime, original_size_bytes
  ) values (
    v_id, v_uid, p_project_id, p_title, v_position, 'uploading',
    'originals/' || v_uid || '/' || v_id || '.' || p_ext, p_ext, coalesce(p_mime, ''), p_size
  )
  returning * into v_track;

  return v_track;
end;
$$;

-- Permissões ----------------------------------------------------------------
-- Usuários só alteram as colunas listadas; status, chaves, tamanhos e limite
-- mudam apenas pelo servidor (service role) ou por funções security definer.

revoke all on public.profiles, public.projects, public.tracks, public.share_links from anon, authenticated;
grant all on public.profiles, public.projects, public.tracks, public.share_links to service_role;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

grant select, insert, delete on public.projects to authenticated;
grant update (name) on public.projects to authenticated;

grant select, delete on public.tracks to authenticated;
grant update (title, project_id, position) on public.tracks to authenticated;

grant select, insert, delete on public.share_links to authenticated;
grant update (is_active, allow_download) on public.share_links to authenticated;

revoke execute on function public.storage_used() from public, anon;
revoke execute on function public.create_upload(text, text, text, bigint, uuid) from public, anon;
grant execute on function public.storage_used() to authenticated;
grant execute on function public.create_upload(text, text, text, bigint, uuid) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- RLS -----------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.tracks enable row level security;
alter table public.share_links enable row level security;

create policy "perfil próprio: ler" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "perfil próprio: alterar" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "projetos próprios: ler" on public.projects
  for select to authenticated using (user_id = (select auth.uid()));
create policy "projetos próprios: criar" on public.projects
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "projetos próprios: alterar" on public.projects
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "projetos próprios: apagar" on public.projects
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "faixas próprias: ler" on public.tracks
  for select to authenticated using (user_id = (select auth.uid()));
create policy "faixas próprias: alterar" on public.tracks
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      project_id is null
      or exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid()))
    )
  );
create policy "faixas próprias: apagar" on public.tracks
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "links próprios: ler" on public.share_links
  for select to authenticated using (user_id = (select auth.uid()));
create policy "links próprios: criar" on public.share_links
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      (track_id is not null and exists (
        select 1 from public.tracks t where t.id = track_id and t.user_id = (select auth.uid())))
      or (project_id is not null and exists (
        select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
    )
  );
create policy "links próprios: alterar" on public.share_links
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "links próprios: apagar" on public.share_links
  for delete to authenticated using (user_id = (select auth.uid()));
