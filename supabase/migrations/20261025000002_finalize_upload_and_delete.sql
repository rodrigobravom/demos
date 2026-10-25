-- Demos: confirmação do upload com trava de cota e exclusão de faixas só pela API.

-- Confirma o envio com o tamanho real do arquivo. Usa a mesma trava do create_upload,
-- para que envios simultâneos não furem o limite de espaço.
create function public.finalize_upload(p_track_id uuid, p_real_size bigint)
returns public.tracks
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_limit bigint;
  v_used bigint;
  v_track public.tracks;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select storage_limit_bytes into v_limit from public.profiles where id = v_uid for update;

  select * into v_track from public.tracks
  where id = p_track_id and user_id = v_uid and status = 'uploading'
  for update;
  if v_track.id is null then
    raise exception 'invalid_state';
  end if;

  select coalesce(sum(original_size_bytes + coalesce(preview_size_bytes, 0)), 0)
    into v_used from public.tracks where user_id = v_uid;
  if v_used - v_track.original_size_bytes + p_real_size > v_limit then
    raise exception 'quota_exceeded';
  end if;

  update public.tracks
  set original_size_bytes = p_real_size, status = 'processing', failure_reason = null
  where id = p_track_id
  returning * into v_track;

  return v_track;
end;
$$;

revoke execute on function public.finalize_upload(uuid, bigint) from public, anon;
grant execute on function public.finalize_upload(uuid, bigint) to authenticated;

-- Excluir uma faixa precisa apagar os arquivos junto; por isso só a API (service role) apaga.
-- Exclusão direta pelo banco deixaria arquivos fora da contagem de espaço.
revoke delete on public.tracks from authenticated;
drop policy "faixas próprias: apagar" on public.tracks;
