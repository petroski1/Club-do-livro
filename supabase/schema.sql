-- Clube do Livro: esquema do banco (Supabase / Postgres)
-- Contas: auth.users do Supabase. Cada pessoa pode estar em vários clubes.

-- ============ TABELAS ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 60),
  created_at timestamptz not null default now()
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 60),
  codigo text not null unique,
  criador uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ciclo int not null default 1 check (ciclo >= 1),
  fim_ind timestamptz,
  fim_v1 timestamptz,
  fim_v2 timestamptz,
  encontro timestamptz,
  encontro_local text not null default '' check (char_length(encontro_local) <= 120),
  created_at timestamptz not null default now()
);

create table public.club_members (
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  papel text not null default 'membro' check (papel in ('admin','membro')),
  entrou_em timestamptz not null default now(),
  primary key (club_id, user_id)
);
create index club_members_user_idx on public.club_members(user_id);

create table public.indicacoes (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  ciclo int not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 140),
  autor text not null default '' check (char_length(autor) <= 100),
  porque text not null default '' check (char_length(porque) <= 400),
  capa text check (capa is null or (capa like 'https://%' and char_length(capa) <= 500)),
  paginas int check (paginas is null or paginas between 1 and 20000),
  created_at timestamptz not null default now()
);
create index indicacoes_club_ciclo_idx on public.indicacoes(club_id, ciclo);
create index indicacoes_user_idx on public.indicacoes(user_id);

-- Votos secretos: cada pessoa só lê o próprio; contagens saem pela função resultado()
create table public.votos (
  club_id uuid not null references public.clubs(id) on delete cascade,
  ciclo int not null,
  rodada smallint not null check (rodada in (1,2)),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  escolhas text[] not null,
  updated_at timestamptz not null default now(),
  primary key (club_id, ciclo, rodada, user_id),
  check ((rodada = 1 and cardinality(escolhas) between 1 and 3) or (rodada = 2 and cardinality(escolhas) = 1))
);
create index votos_user_idx on public.votos(user_id);

create table public.removidos (
  club_id uuid not null references public.clubs(id) on delete cascade,
  ciclo int not null,
  livro_key text not null,
  primary key (club_id, ciclo, livro_key)
);

create table public.leituras (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  ciclo int not null,
  livro_key text not null,
  titulo text not null,
  autor text not null default '',
  capa text check (capa is null or capa like 'https://%'),
  indicado_por uuid[] not null default '{}',
  escolhido_em timestamptz not null default now(),
  unique (club_id, ciclo)
);

-- ============ FUNÇÕES AUXILIARES ============
create function public.is_member(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.club_members where club_id = c and user_id = (select auth.uid()))
$$;

create function public.is_admin(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.club_members where club_id = c and user_id = (select auth.uid()) and papel = 'admin')
$$;

create function public.shares_club(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_members a join public.club_members b on a.club_id = b.club_id
    where a.user_id = (select auth.uid()) and b.user_id = u)
$$;

create function public.ciclo_atual(c uuid) returns int
language sql stable security definer set search_path = '' as $$
  select ciclo from public.clubs where id = c
$$;

-- Fase atual: ind (indicações) -> v1 (1ª votação) -> v2 (final) -> fim
create function public.fase(c uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.leituras l where l.club_id = k.id and l.ciclo = k.ciclo) then 'fim'
    when k.fim_ind is null or now() < k.fim_ind then 'ind'
    when k.fim_v1 is null or now() < k.fim_v1 then 'v1'
    when k.fim_v2 is null or now() < k.fim_v2 then 'v2'
    else 'fim' end
  from public.clubs k where k.id = c
$$;

create function public.novo_codigo_txt() returns text
language plpgsql volatile set search_path = '' as $$
declare abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; s text;
begin
  loop
    s := '';
    for i in 1..6 loop s := s || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.clubs where codigo = s);
  end loop;
  return s;
end $$;

-- ============ RPCs ============
create function public.criar_clube(p_nome text) returns public.clubs
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k public.clubs;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if coalesce(trim(p_nome), '') = '' then raise exception 'Dê um nome ao clube'; end if;
  insert into public.clubs (nome, codigo, criador) values (left(trim(p_nome), 60), public.novo_codigo_txt(), uid) returning * into k;
  insert into public.club_members (club_id, user_id, papel) values (k.id, uid, 'admin');
  return k;
end $$;

create function public.entrar_no_clube(p_codigo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); cid uuid;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  select id into cid from public.clubs where codigo = upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  if cid is null then raise exception 'Código não encontrado'; end if;
  insert into public.club_members (club_id, user_id) values (cid, uid) on conflict do nothing;
  return cid;
end $$;

create function public.trocar_codigo(p_club uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  if not public.is_admin(p_club) then raise exception 'Só quem organiza pode trocar o código'; end if;
  s := public.novo_codigo_txt();
  update public.clubs set codigo = s where id = p_club;
  return s;
end $$;

-- Contagem de votos: só aparece quando a rodada fecha
create function public.resultado(p_club uuid, p_ciclo int, p_rodada int)
returns table (livro_key text, votos bigint)
language plpgsql stable security definer set search_path = '' as $$
declare f text; c int;
begin
  if not public.is_member(p_club) then return; end if;
  f := public.fase(p_club); c := public.ciclo_atual(p_club);
  if not (p_ciclo < c or (p_rodada = 1 and f in ('v2','fim')) or (p_rodada = 2 and f = 'fim')) then return; end if;
  return query
    select e.k, count(*) from public.votos v, unnest(v.escolhas) as e(k)
    where v.club_id = p_club and v.ciclo = p_ciclo and v.rodada = p_rodada
    group by e.k;
end $$;

-- Quem já votou (sem revelar em quê)
create function public.votantes(p_club uuid, p_ciclo int, p_rodada int)
returns setof uuid
language sql stable security definer set search_path = '' as $$
  select v.user_id from public.votos v
  where public.is_member(p_club) and v.club_id = p_club and v.ciclo = p_ciclo and v.rodada = p_rodada
$$;

-- Limite de 3 indicações por pessoa por ciclo
create function public.limite_indicacoes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.club_id::text || new.user_id::text));
  if (select count(*) from public.indicacoes where club_id = new.club_id and ciclo = new.ciclo and user_id = new.user_id) >= 3 then
    raise exception 'Cada pessoa indica até 3 livros';
  end if;
  return new;
end $$;
create trigger indicacoes_limite before insert on public.indicacoes for each row execute function public.limite_indicacoes();

-- Perfil criado junto com a conta
create function public.novo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome) values (new.id, left(coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)), 60))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.novo_usuario();

revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_member(uuid), public.is_admin(uuid), public.shares_club(uuid), public.ciclo_atual(uuid), public.fase(uuid),
  public.criar_clube(text), public.entrar_no_clube(text), public.trocar_codigo(uuid), public.resultado(uuid,int,int), public.votantes(uuid,int,int)
  to authenticated;

-- ============ RLS ============
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.indicacoes enable row level security;
alter table public.votos enable row level security;
alter table public.removidos enable row level security;
alter table public.leituras enable row level security;

create policy "ver perfis do clube" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.shares_club(id));
create policy "editar o próprio perfil" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "criar o próprio perfil" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

create policy "membros veem o clube" on public.clubs for select to authenticated using (public.is_member(id));
create policy "admins editam o clube" on public.clubs for update to authenticated using (public.is_admin(id)) with check (public.is_admin(id));
create policy "criador apaga o clube" on public.clubs for delete to authenticated using (criador = (select auth.uid()));

create policy "membros veem membros" on public.club_members for select to authenticated using (public.is_member(club_id));
create policy "sair ou remover" on public.club_members for delete to authenticated using (user_id = (select auth.uid()) or public.is_admin(club_id));
create policy "admins mudam papel" on public.club_members for update to authenticated using (public.is_admin(club_id)) with check (public.is_admin(club_id));

create policy "membros veem indicações" on public.indicacoes for select to authenticated using (public.is_member(club_id));
create policy "indicar na fase certa" on public.indicacoes for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_member(club_id) and ciclo = public.ciclo_atual(club_id) and public.fase(club_id) = 'ind');
create policy "tirar indicação" on public.indicacoes for delete to authenticated
  using ((user_id = (select auth.uid()) and ciclo = public.ciclo_atual(club_id) and public.fase(club_id) = 'ind') or public.is_admin(club_id));

create policy "ver o próprio voto" on public.votos for select to authenticated using (user_id = (select auth.uid()));
create policy "votar na fase certa" on public.votos for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_member(club_id) and ciclo = public.ciclo_atual(club_id)
    and public.fase(club_id) = case rodada when 1 then 'v1' else 'v2' end);
create policy "trocar o voto" on public.votos for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and ciclo = public.ciclo_atual(club_id)
    and public.fase(club_id) = case rodada when 1 then 'v1' else 'v2' end);
create policy "apagar o voto" on public.votos for delete to authenticated
  using (user_id = (select auth.uid()) and public.fase(club_id) = case rodada when 1 then 'v1' else 'v2' end);

create policy "membros veem removidos" on public.removidos for select to authenticated using (public.is_member(club_id));
create policy "admins removem" on public.removidos for insert to authenticated with check (public.is_admin(club_id));
create policy "admins desfazem remoção" on public.removidos for delete to authenticated using (public.is_admin(club_id));

create policy "membros veem leituras" on public.leituras for select to authenticated using (public.is_member(club_id));
create policy "admins registram leitura" on public.leituras for insert to authenticated with check (public.is_admin(club_id));
create policy "admins editam leitura" on public.leituras for update to authenticated using (public.is_admin(club_id)) with check (public.is_admin(club_id));
create policy "admins apagam leitura" on public.leituras for delete to authenticated using (public.is_admin(club_id));

-- Tempo real (votos ficam de fora para continuarem secretos)
alter publication supabase_realtime add table public.clubs, public.club_members, public.indicacoes, public.removidos, public.leituras;

-- Funções internas (gatilhos e gerador de código) não ficam expostas na API
revoke execute on function public.limite_indicacoes(), public.novo_usuario(), public.novo_codigo_txt() from authenticated, anon, public;

-- ============ PRAZOS AUTOMÁTICOS ============
-- Duração de cada fase em horas (padrão: 24h de indicações, 12h de 1ª votação, 24h de final)
alter table public.clubs
  add column dur_ind int not null default 24 check (dur_ind between 1 and 720),
  add column dur_v1 int not null default 12 check (dur_v1 between 1 and 720),
  add column dur_v2 int not null default 24 check (dur_v2 between 1 and 720);

create or replace function public.criar_clube(p_nome text) returns public.clubs
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k public.clubs;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if coalesce(trim(p_nome), '') = '' then raise exception 'Dê um nome ao clube'; end if;
  insert into public.clubs (nome, codigo, criador, fim_ind, fim_v1, fim_v2)
  values (left(trim(p_nome), 60), public.novo_codigo_txt(), uid,
          now() + interval '24 hours', now() + interval '36 hours', now() + interval '60 hours')
  returning * into k;
  insert into public.club_members (club_id, user_id, papel) values (k.id, uid, 'admin');
  return k;
end $$;

create function public.novo_ciclo(p_club uuid) returns public.clubs
language plpgsql security definer set search_path = '' as $$
declare k public.clubs;
begin
  if not public.is_admin(p_club) then raise exception 'Só quem organiza pode começar um novo ciclo'; end if;
  update public.clubs set
    ciclo = ciclo + 1,
    fim_ind = now() + make_interval(hours => dur_ind),
    fim_v1 = now() + make_interval(hours => dur_ind + dur_v1),
    fim_v2 = now() + make_interval(hours => dur_ind + dur_v1 + dur_v2)
  where id = p_club returning * into k;
  return k;
end $$;
revoke execute on function public.novo_ciclo(uuid) from public, anon;
grant execute on function public.novo_ciclo(uuid) to authenticated;
revoke execute on function public.criar_clube(text) from public, anon;
grant execute on function public.criar_clube(text) to authenticated;

-- ============ SEM VALIDAÇÃO DE E-MAIL ============
-- Toda conta nova já nasce confirmada (o clube não usa o e-mail de validação)
create function public.auto_confirmar_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is null then new.email_confirmed_at := now(); end if;
  return new;
end $$;
revoke execute on function public.auto_confirmar_email() from public, anon, authenticated;
create trigger auto_confirmar_email before insert on auth.users for each row execute function public.auto_confirmar_email();

-- ============ ESTANTE PESSOAL (livros que cada pessoa já leu) ============
create table public.lidos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 140),
  autor text not null default '' check (char_length(autor) <= 100),
  capa text check (capa is null or (capa like 'https://%' and char_length(capa) <= 500)),
  paginas int check (paginas is null or paginas between 1 and 20000),
  nota smallint check (nota is null or nota between 1 and 5),
  comentario text not null default '' check (char_length(comentario) <= 400),
  created_at timestamptz not null default now()
);
create index lidos_user_idx on public.lidos(user_id, created_at desc);
alter table public.lidos enable row level security;
-- quem está em algum clube com a pessoa vê a estante dela; só a dona mexe
create policy "ver estantes do clube" on public.lidos for select to authenticated
  using (user_id = (select auth.uid()) or public.shares_club(user_id));
create policy "adicionar na própria estante" on public.lidos for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "editar a própria estante" on public.lidos for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "tirar da própria estante" on public.lidos for delete to authenticated
  using (user_id = (select auth.uid()));

-- ============ QUANTIDADES CONFIGURÁVEIS ============
alter table public.clubs
  add column max_ind int not null default 3 check (max_ind between 1 and 10),  -- indicações por pessoa (depois ampliado para 50)
  add column max_v1 int not null default 3 check (max_v1 between 1 and 10),    -- escolhas na 1ª votação
  add column n_final int not null default 3 check (n_final between 2 and 10);  -- livros na final

alter table public.votos drop constraint votos_check;
alter table public.votos add constraint votos_check
  check ((rodada = 1 and cardinality(escolhas) between 1 and 10) or (rodada = 2 and cardinality(escolhas) = 1));

create or replace function public.limite_indicacoes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim int;
begin
  perform pg_advisory_xact_lock(hashtext(new.club_id::text || new.user_id::text));
  select max_ind into lim from public.clubs where id = new.club_id;
  if (select count(*) from public.indicacoes where club_id = new.club_id and ciclo = new.ciclo and user_id = new.user_id) >= coalesce(lim, 3) then
    raise exception 'Cada pessoa indica até % livro(s)', coalesce(lim, 3);
  end if;
  return new;
end $$;

create function public.limite_votos() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim int;
begin
  if new.rodada = 1 then
    select max_v1 into lim from public.clubs where id = new.club_id;
    if cardinality(new.escolhas) > coalesce(lim, 3) then raise exception 'Cada pessoa escolhe até % livro(s)', coalesce(lim, 3); end if;
  end if;
  return new;
end $$;
create trigger votos_limite before insert or update on public.votos for each row execute function public.limite_votos();
revoke execute on function public.limite_indicacoes(), public.limite_votos() from public, anon, authenticated;

-- Indicações por pessoa: até 50
alter table public.clubs drop constraint clubs_max_ind_check;
alter table public.clubs add constraint clubs_max_ind_check check (max_ind between 1 and 50);
