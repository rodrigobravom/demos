-- Arte da capa escolhida em "Outra arte": a semente do sorteio. Nula = a arte que nasce do nome do projeto.
-- Nula por padrão, então o código que ainda não lê a coluna continua funcionando. Pode rodar mais de uma vez.
alter table public.projects add column if not exists cover_seed integer check (cover_seed >= 0);

-- O usuário só altera colunas liberadas uma a uma (ver o schema inicial): a semente entra na lista.
grant update (cover_seed) on public.projects to authenticated;
