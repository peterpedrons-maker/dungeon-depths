-- OS RELATÓRIOS DE ERRO AUTOMÁTICOS de «Sentença» no Supabase do Pedro (DESIGN.md §148).
-- COMO INSTALAR (uma vez só):
--   1. Supabase → o projeto → SQL Editor → New query.
--   2. Cole este arquivo inteiro.
--   3. Troque as DUAS ocorrências de SEU_EMAIL_AQUI pelo e-mail do seu login de administrador (só ali no SQL Editor; no repositório fica
--      o marcador).
--   4. Run. Pode rodar de novo quando quiser: nada é apagado nem duplicado.
--
-- O jogo publicado manda um relatório pequeno quando dá erro, congela (um quadro parado mais de 1 s), fica lento (a mediana de 10 s acima
-- de 50 ms) ou perde a placa de vídeo. Sem nome, sem e-mail, sem endereço, sem o texto do jogador: só o número aleatório do aparelho
-- (o mesmo da tabela jogadores), a sala, o que estava acontecendo, o perfil de imagem, a tela e o navegador.
-- O jogo NÃO lê nem grava a tabela direto: só chama a função relatar(), que confere os tamanhos, segura no máximo 20 por aparelho por dia
-- (e 3000 por dia no total) e grava. Ler e apagar: só o administrador logado (a tela ?admin=1 do jogo, aba Relatórios).

create table if not exists public.relatorios (
  id         bigint generated always as identity primary key,
  rid        uuid unique,                          -- o número do relatório (o mesmo relatório reenviado não entra duas vezes)
  criado     timestamptz not null default now(),   -- quando chegou
  quando     timestamptz,                          -- quando aconteceu (o relógio do aparelho)
  aparelho   uuid,                                 -- o número aleatório do aparelho
  tipo       text not null,                        -- erro, congelou, lento, contexto
  mensagem   text,
  pilha      text,
  versao     text,                                 -- o cache do service worker (ex.: sentenca-v208)
  sala       text,
  capitulo   int,
  estado     text,                                 -- o que estava acontecendo: "jogo · caderno · gema"...
  quadros    jsonb,                                -- mediana, p95 e o maior quadro dos últimos 10 s (ms); "parado" no congelou
  perfil     jsonb,                                -- imagem, celular, tela, dpr, idioma
  navegador  text,                                 -- só o sistema e o navegador com a versão (ex.: "Android 14 · Chrome 131")
  teste      boolean not null default false        -- relatórios dos testes forçados (a tela de administrador os esconde)
);

create index if not exists relatorios_aparelho_criado on public.relatorios (aparelho, criado);
create index if not exists relatorios_criado on public.relatorios (criado desc);

alter table public.relatorios enable row level security;

-- ninguém grava nem lê direto pela chave pública do jogo
revoke all on public.relatorios from anon, authenticated;
grant select on public.relatorios to authenticated;

-- leitura: só o administrador (o seu e-mail)
drop policy if exists "so o administrador le" on public.relatorios;
create policy "so o administrador le" on public.relatorios
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_AQUI');

-- a única porta de entrada do jogo: confere tipos e tamanhos, segura o excesso e grava
create or replace function public.relatar(p jsonb) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_aparelho uuid;
  v_rid uuid;
  v_tipo text;
  v_quando timestamptz;
  v_cap int;
  v_quadros jsonb;
  v_perfil jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 8000 then
    return;
  end if;
  begin
    v_aparelho := (p ->> 'aparelho')::uuid;
    v_rid := (p ->> 'rid')::uuid;
    v_quando := least(coalesce((p ->> 'quando')::timestamptz, now()), now());
    v_cap := least(greatest(coalesce((p ->> 'capitulo')::int, 0), 0), 99);
  exception when others then
    return;
  end;
  v_tipo := p ->> 'tipo';
  if v_aparelho is null or v_tipo not in ('erro', 'congelou', 'lento', 'contexto') then
    return;
  end if;
  -- os números (quadros) e o perfil: só objetos pequenos
  v_quadros := case when jsonb_typeof(p -> 'quadros') = 'object' and length((p -> 'quadros')::text) <= 300 then p -> 'quadros' end;
  v_perfil := case when jsonb_typeof(p -> 'perfil') = 'object' and length((p -> 'perfil')::text) <= 400 then p -> 'perfil' end;
  -- o freio: 20 por aparelho por dia, 3000 por dia no total
  if (select count(*) from relatorios where aparelho = v_aparelho and criado > now() - interval '1 day') >= 20 then
    return;
  end if;
  if (select count(*) from relatorios where criado > now() - interval '1 day') >= 3000 then
    return;
  end if;
  insert into relatorios (rid, quando, aparelho, tipo, mensagem, pilha, versao, sala, capitulo, estado, quadros, perfil, navegador, teste)
  values (
    v_rid,
    v_quando,
    v_aparelho,
    v_tipo,
    left(p ->> 'mensagem', 300),
    left(p ->> 'pilha', 1500),
    left(p ->> 'versao', 40),
    left(p ->> 'sala', 80),
    v_cap,
    left(p ->> 'estado', 160),
    v_quadros,
    v_perfil,
    left(p ->> 'navegador', 60),
    coalesce((p ->> 'teste')::boolean, false)
  )
  on conflict (rid) do nothing;
exception when others then
  return; -- (dado estranho: ignora, nunca derruba nada)
end;
$$;

revoke all on function public.relatar(jsonb) from public;
grant execute on function public.relatar(jsonb) to anon, authenticated;

-- apagar os relatórios com mais de `dias` dias (0 = todos): só o administrador. Devolve quantos apagou.
create or replace function public.limpar_relatorios(dias int) returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  if (auth.jwt() ->> 'email') is distinct from 'SEU_EMAIL_AQUI' then
    raise exception 'só o administrador';
  end if;
  delete from relatorios where criado < now() - make_interval(days => greatest(coalesce(dias, 30), 0));
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.limpar_relatorios(int) from public, anon;
grant execute on function public.limpar_relatorios(int) to authenticated;
