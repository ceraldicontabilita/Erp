-- 10/12/2026. «Da caricare» contava le fatture estere senza pagamento solo con storica nulla,
-- ma il lettore scrive storica = false: l'avviso non usciva mai. Ora conta tutte le non storiche.
do $mig$
declare f text; g text;
begin
  f := pg_get_functiondef('privato.da_caricare_interna()'::regprocedure);
  g := replace(f, 'where data >= date ''2026-01-01'' and storica is null and movimento_id is null',
                  'where data >= date ''2026-01-01'' and storica is not true and movimento_id is null');
  if g = f then raise exception 'da_caricare_interna: testo atteso non trovato'; end if;
  execute g;
end $mig$;
