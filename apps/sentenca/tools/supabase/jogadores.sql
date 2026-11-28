-- AS ESTATÍSTICAS DOS JOGADORES de «Sentença» no Supabase do Pedro (DESIGN.md §108). Colar inteiro no SQL Editor do projeto e rodar uma vez.
-- Antes de rodar, troque SEU_EMAIL_AQUI (perto do fim) pelo e-mail da sua conta de administrador.
--
-- Uma linha por APARELHO (um número aleatório que o jogo guarda no próprio aparelho; sem nome, sem e-mail, sem conta para o jogador).
-- O jogo NÃO lê nem mexe na tabela direto: só chama a função registrar(), que grava a linha daquele aparelho e só deixa os números crescerem.
-- Ler a tabela: só o administrador logado (a tela ?admin=1 do jogo, ou o próprio painel do Supabase).

create table if not exists public.jogadores (
  id               uuid primary key,                    -- o número aleatório do aparelho
  primeira_vez     timestamptz not null default now(),
  ultima_vez       timestamptz not null default now(),
  aparelho         text,                                 -- ex.: "iPhone · Safari", "Android · Chrome", "Windows · Chrome"
  idioma           text,                                 -- pt, en, es
  sala_mais_longe  int  not null default 0,              -- o número da sala mais adiante a que chegou (1 a 24 no capítulo 1)
  sala_nome        text,                                 -- o nome dela
  salas_visitadas  int  not null default 0,              -- quantas salas diferentes já pisou
  tempo_jogado     int  not null default 0,              -- segundos jogando de verdade (menus e pausa não contam)
  terminou         boolean not null default false,       -- terminou o capítulo 1
  gemas            int  not null default 0,
  jogos_novos      int  not null default 0,              -- quantas vezes começou um jogo novo
  sessoes          int  not null default 0               -- quantas vezes abriu o jogo
);

alter table public.jogadores enable row level security;

-- ninguém grava nem lê direto pela chave pública do jogo
revoke all on public.jogadores from anon, authenticated;
grant select on public.jogadores to authenticated;

-- leitura: só o administrador (o seu e-mail)
drop policy if exists "so o administrador le" on public.jogadores;
create policy "so o administrador le" on public.jogadores
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_AQUI');

-- a única porta de entrada do jogo: grava a linha do aparelho. Os números só crescem (a sala mais longe, as salas, as gemas), o tempo
-- e os contadores somam, e tudo tem limite (ninguém consegue mandar lixo grande)
create or replace function public.registrar(p jsonb) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_sala int;
begin
  begin
    v_id := (p ->> 'id')::uuid;
    v_sala := least(greatest(coalesce((p ->> 'sala')::int, 0), 0), 999);
  exception when others then
    return;
  end;
  if v_id is null then
    return;
  end if;
  insert into jogadores as j (id, aparelho, idioma, sala_mais_longe, sala_nome, salas_visitadas, tempo_jogado, terminou, gemas, jogos_novos, sessoes)
  values (
    v_id,
    left(p ->> 'aparelho', 60),
    left(p ->> 'idioma', 5),
    v_sala,
    left(p ->> 'sala_nome', 80),
    least(greatest(coalesce((p ->> 'salas')::int, 0), 0), 999),
    least(greatest(coalesce((p ->> 'tempo')::int, 0), 0), 3600),
    coalesce((p ->> 'terminou')::boolean, false),
    least(greatest(coalesce((p ->> 'gemas')::int, 0), 0), 21),
    least(greatest(coalesce((p ->> 'novo')::int, 0), 0), 1),
    least(greatest(coalesce((p ->> 'sessao')::int, 0), 0), 1)
  )
  on conflict (id) do update set
    ultima_vez      = now(),
    aparelho        = coalesce(excluded.aparelho, j.aparelho),
    idioma          = coalesce(excluded.idioma, j.idioma),
    sala_mais_longe = greatest(j.sala_mais_longe, excluded.sala_mais_longe),
    sala_nome       = case when excluded.sala_mais_longe > j.sala_mais_longe then excluded.sala_nome else j.sala_nome end,
    salas_visitadas = greatest(j.salas_visitadas, excluded.salas_visitadas),
    tempo_jogado    = j.tempo_jogado + excluded.tempo_jogado,
    terminou        = j.terminou or excluded.terminou,
    gemas           = greatest(j.gemas, excluded.gemas),
    jogos_novos     = j.jogos_novos + excluded.jogos_novos,
    sessoes         = j.sessoes + excluded.sessoes;
exception when others then
  return; -- (dado estranho: ignora, nunca derruba nada)
end;
$$;

revoke all on function public.registrar(jsonb) from public;
grant execute on function public.registrar(jsonb) to anon, authenticated;
