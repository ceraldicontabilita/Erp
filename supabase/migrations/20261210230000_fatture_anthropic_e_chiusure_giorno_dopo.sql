-- 10/12/2026, con il sì del titolare.
-- 1) Le fatture di Anthropic, PBC (USA, senza partita IVA estera) erano scartate come «non è una fattura estera»:
--    il lettore non conosceva la forma societaria PBC. Si aggiunge PBC e si riconoscono gli abbonamenti Claude come servizi.
-- 2) Il lettore delle fatture estere rilegge i documenti segnati «da rileggere» (nessuna riga cancellata:
--    lo scarto resta come storico con il nuovo motivo).
-- 3) «Da caricare» non chiede più i corrispettivi dei giorni chiusi col giorno dopo (stesso progressivo, POS del giorno incassato).
do $mig$
declare f text; g text;
begin
  f := pg_get_functiondef('public.analizza_fattura_estera(text,text)'::regprocedure);
  g := replace(f, 'Sp\. z o\.o\.))', 'Sp\. z o\.o\.|PBC))');
  g := replace(g, '|\mCredits\M'' then true', '|\mCredits\M|Claude (Pro|Max|Team)|extra usage|API usage'' then true');
  if g = f or (length(g) - length(f)) <> 4 + 44 then raise exception 'analizza_fattura_estera: testo atteso non trovato'; end if;
  execute g;

  f := pg_get_functiondef('public.leggi_fatture_estere(integer)'::regprocedure);
  g := replace(f, 'where s.documento_id = d.id)', 'where s.documento_id = d.id and s.motivo is distinct from ''da rileggere'')');
  g := replace(g, 'on conflict do nothing;', 'on conflict (documento_id) do update set motivo = excluded.motivo, guardato_il = now();');
  g := replace(g, '    n := n + 1;', '    update public.fatture_estere_scartate set motivo = ''riletta: fattura estera letta'', guardato_il = now() where documento_id = r.id;
    n := n + 1;');
  if g = f or g !~ 'da rileggere' or g !~ 'riletta: fattura estera letta' then raise exception 'leggi_fatture_estere: testo atteso non trovato'; end if;
  execute g;

  f := pg_get_functiondef('privato.da_caricare_interna()'::regprocedure);
  g := replace(f, 'where not exists (select 1 from public.corrispettivi c where c.data = g.d) and g.d >= date ''2026-01-01''),',
    'where not exists (select 1 from public.corrispettivi c where c.data = g.d) and g.d >= date ''2026-01-01''
                                and not exists (select 1 from public.coerenza_pos_giornaliera p where p.data = g.d and p.esito = ''chiusa_col_giorno_dopo'')),');
  if g = f then raise exception 'da_caricare_interna: testo atteso non trovato'; end if;
  execute g;
end $mig$;
