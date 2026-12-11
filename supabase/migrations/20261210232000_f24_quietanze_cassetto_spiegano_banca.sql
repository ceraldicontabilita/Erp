-- 10/12/2026, decisione del titolare: un addebito F24 in banca è pagato se il Cassetto fiscale
-- ha la quietanza con il protocollo dell'Agenzia delle Entrate, anche senza il modello F24 in archivio.
-- Il modello non si inventa. Sanzioni e interessi da ravvedimento si riconoscono dai codici tributo della quietanza.
create or replace function public.f24_quietanze_cassetto_banca()
returns table (movimento_id bigint, data_contabile date, importo numeric, protocollo text, data_versamento date,
               moduli int, protocolli text[], ravvedimento boolean, codici_ravvedimento text[], tributi text[])
language sql stable security definer set search_path to ''
as $$
  with gruppi as (
    select coalesce(v.protocollo_gruppo, v.protocollo) protocollo, v.data_versamento,
           sum(v.saldo) importo, count(*)::int moduli, array_agg(v.protocollo order by v.protocollo) protocolli
      from public.cassetto_f24_versamenti v
     where v.protocollo !~* '^senza_protocollo'
     group by 1, 2
    having sum(v.saldo) > 0),
  addebiti as materialized (
    select m.id, m.data_contabile, abs(m.importo) importo,
           coalesce(to_date(substring(upper(m.descrizione), 'DATA INCASSO ([0-9]{2}/[0-9]{2}/[0-9]{4})'), 'DD/MM/YYYY'),
                    m.data_valuta, m.data_contabile) incasso
      from public.movimenti_banca m
     where m.importo < 0 and (m.descrizione ilike 'I24 AGENZIA%' or m.descrizione ilike 'F24 TELEMATICO%' or m.descrizione ilike '%Imposte e Tasse%')),
  coppie as (
    select a.id movimento_id, a.data_contabile, a.importo, g.protocollo, g.data_versamento, g.moduli, g.protocolli,
           count(*) over (partition by a.id) n_g, count(*) over (partition by g.protocollo, g.data_versamento) n_a
      from gruppi g join addebiti a on a.importo = g.importo and a.incasso = g.data_versamento)
  select c.movimento_id, c.data_contabile, c.importo, c.protocollo, c.data_versamento, c.moduli, c.protocolli,
         coalesce(r.rav, false), coalesce(r.codici_rav, '{}'), coalesce(r.tributi, '{}')
    from coppie c
    left join lateral (
      select bool_or(coalesce(nullif(t.descrizione_ade, ''), t.etichetta) ~* 'ravvedimento|^interessi') rav,
             array_agg(distinct x.codice) filter (where coalesce(nullif(t.descrizione_ade, ''), t.etichetta) ~* 'ravvedimento|^interessi') codici_rav,
             array_agg(distinct x.codice) tributi
        from public.cassetto_f24_righe x
        left join public.codici_tributo t on t.codice = x.codice and t.tipo = 'codice_tributo'
       where x.protocollo = any (c.protocolli) and x.debito > 0) r on true
   where c.n_g = 1 and c.n_a = 1
     and (coalesce((select auth.role()), '') not in ('anon', 'authenticated') or public.ammesso())
$$;
revoke all on function public.f24_quietanze_cassetto_banca() from public, anon;
grant execute on function public.f24_quietanze_cassetto_banca() to authenticated;

create or replace view public.f24_banca_quietanze_cassetto with (security_invoker = true) as
  select * from public.f24_quietanze_cassetto_banca();
revoke all on public.f24_banca_quietanze_cassetto from anon;
grant select on public.f24_banca_quietanze_cassetto to authenticated;

create or replace view public.f24_banca_movimenti_senza_f24 with (security_invoker = true) as
  with spiegati as materialized (select q.movimento_id from public.f24_quietanze_cassetto_banca() q)
  select m.id as movimento_id, m.data_contabile, abs(m.importo) as importo, m.descrizione
    from public.movimenti_banca m
   where m.importo < 0
     and (m.descrizione ilike 'I24 AGENZIA%' or m.descrizione ilike 'F24 TELEMATICO%' or m.descrizione ilike '%Imposte e Tasse%')
     and not exists (select 1 from public.f24_banca_collegati x where x.movimento_id = m.id)
     and not exists (select 1 from spiegati s where s.movimento_id = m.id);
