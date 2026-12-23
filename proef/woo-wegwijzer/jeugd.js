// Woo-vragen over jeugdhulp. Live uit dezelfde CBS-tabellen als Jeugdzorg per wijk (Beleidsinformatie Jeugd, kosten jeugdzorg); aantallen zoals het CBS ze geeft.
(function (g) {
  const API = 'https://opendata.cbs.nl/ODataApi/OData/', T = { gebruik: '85099NED', verloop: '85097NED', kosten: '83454NED' };
  const JEUGD = /jeugdhulp|jeugdzorg|jeugdwet|jeugdig|jeugdbescherm|jeugdreclass|pleegzorg/i;
  const SOORT = [
    ['contact', /correspondentie|e-?mails?\b|brie(f|ven)\b|appberichten|whatsapp|notulen|gespreksverslag|verslag(en)? van (de |het |alle )?(overleg|gesprek|vergadering|bijeenkomst)|\bmemo('?s|randum|randa)?\b|^\W*(de |het |alle )?agenda/i],
    ['rapport', /rapportage|rapport(en)?\b|evaluatie|beleidsdocument|managementinformatie|onderzoek(en|srapport\w*|sresultaten)?\b|kwaliteitsonderzoek|analyse|knelpunt/i],
    ['kwaliteit', /(melding|signal)\w*.*(kwaliteit|veiligheid|tekortschiet|tekortkoming|misstand)|calamiteit|incident/i],
    ['klacht', /klacht|bezwa(ar|ren)|beroep(schrift|szaak|szaken|sprocedure)|uitspra(ak|ken)\b|\brechters?\b/i],
    ['declaratie', /declarati|gedeclareerd.*(afgewezen|gecorrigeerd)|factu(ur|ren)/i],
    ['overdracht', /overgedragen|overdracht|gewisseld|overgestapt|^(?!.*be[eë]indig).*onderbr(eking|oken)/i],
    ['peraanbieder', /(aantal|hoeveel) (jeugdigen|jongeren|kinderen|cli[eë]nten|trajecten)\b.*(per|bij (elke|iedere|welke)) (zorg|jeugdhulp)?aanbieder/i],
    ['aanbieder', /aanbieder|contract|inkoop|aanbested/i],
    ['gemkosten', /(kosten|uitgaven).*per (jeugdige|jongere|kind|cli[eë]nt|(jeugdhulp)?traject)|gemiddelde (kosten|uitgaven)/i],
    ['kosten', /uitgaven|kosten|budget|bedrag|\blasten\b|financi[eë]le (lasten|middelen|resultaten)/i],
    ['wacht', /wachttijd|wachtlijst|wachtenden|\bwacht(en)?\b|tijd tussen/i],
    ['verwijzer', /verwijz|verwezen/i],
    ['zwaarte', /zorgzwaarte|zwaarte|intensiteit/i],
    ['tegelijk', /tegelijk|gelijktijdig|meer(dere)? vormen|combinatie|stapeling/i],
    ['toegang', /melding|aangemeld|aanmelding|hulpvra(ag|gen)|aanvra(ag|gen)|beschikking|toegekend|toekenning|afgewezen|afwijzing/i],
    ['reden', /voortijdig|reden(en)? (van|voor|waarom)|uitval|be[eë]indigd.*reden/i],
    ['herhaald', /opnieuw|herhaald|terugkeer|terugval/i],
    ['meermaals', /(meerdere keren|meermaals|vaker dan|twee keer|binnen (een|één) (kalender)?jaar)/i],
    ['stroom', /(gestart|begonnen|nieuwe?|gestopt|afgesloten|be[eë]indigd)e?\b.*traject|traject\w*.*(gestart|start\b|begonnen|be[eë]indigd|gestopt)|instroom|uitstroom/i],
    ['duur', /\bduur\b|hoe lang|doorlooptijd|looptijd/i],
    ['vorm', /verblijf|pleegzorg|ambulant|specialistisch|\bvormen?\b|\btype\b|soort(en)? (jeugd)?hulp/i],
    ['aantal', /aantal|hoeveel|jeugdigen/i]
  ];
  const kop = v => v.split(/\n\s*(?:1[.)]|[-•*])\s/)[0];
  // zonder het woord jeugd telt een vraag alleen mee als de aanhef over jeugd gaat en de vraag geen eigen onderwerp heeft
  function soort(zin, verzoek, eigen, kopje, ander) {
    if (!JEUGD.test(zin) && (eigen || !(JEUGD.test(kopje || '') || (!ander && JEUGD.test(kop(verzoek)))))) return null;
    const s = SOORT.find(([, re]) => re.test(zin)); return s ? s[0] : null;
  }
  const VORM = [['A045560', 'Alle jeugdhulp', 0], ['A042503', 'Zonder verblijf', 0], ['A045550', 'Ambulant, bij de aanbieder', 1], ['A045551', 'Daghulp, bij de aanbieder', 1], ['A045552', 'In het netwerk van de jongere, zoals thuis of op school', 1], ['A017916', 'Door het wijk- of buurtteam', 1], ['A027918', 'Met verblijf', 0], ['A045530', 'Pleegzorg', 1], ['A045531', 'Gezinsgericht, zoals een gezinshuis', 1], ['A045532', 'Gesloten plaatsing', 1], ['A045533', 'Ander verblijf bij een aanbieder', 1], ['A045553', 'Met een persoonsgebonden budget', 0]];
  const KOST = [['A047012', 'Jeugdhulp zonder verblijf, door het wijk- of buurtteam'], ['A047013', 'Jeugdhulp zonder verblijf, andere aanbieders'], ['A047014', 'Jeugdhulp met verblijf'], ['A045560', 'Jeugdhulp samen'], ['A050058', 'Jeugdbescherming en jeugdreclassering'], ['A048267', 'Overig of niet in te delen'], ['A045561', 'Jeugdzorg totaal']];
  const bak = {};
  async function odata(t, f) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
    try { const r = await fetch(`${API}${t}/TypedDataSet?$format=json&$filter=${encodeURIComponent(f)}`, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return (await r.json()).value; } finally { clearTimeout(to); }
  }
  const status = t => fetch(`${API}${t}/Perioden?$format=json`).then(r => r.json()).then(j => Object.fromEntries(j.value.map(x => [x.Key.trim(), x.Status]))).catch(() => ({}));
  const VERW = [['T001376', 'Alle verwijzers'], ['A044133', 'Huisarts'], ['A044132', 'Gemeentelijke toegang'], ['A044136', 'Medisch specialist'], ['A044135', 'Gecertificeerde instelling'], ['A044134', 'Jeugdarts'], ['A044137', 'Rechter, officier van justitie en dergelijke'], ['A044138', 'Geen verwijzer'], ['A044139', 'Onbekend']];
  // kosten gedeeld door jongeren: alleen jaren waarvan beide bekend zijn
  async function gemiddeld(gm) {
    const [k, n] = await Promise.all([haal('kosten', gm), haal('gebruik', gm)]), d = {}, w = j => [k.d[j]?.A045560?.GerealiseerdeKosten_2, n.d[j]?.A045560?.JongerenMetJeugdzorg_1];
    const jaren = k.jaren.filter(j => { const [a, b] = w(j); if (a == null || !b) return false; d[j] = { kosten: a, n: b, gem: Math.round(a * 1000 / b / 100) * 100 }; return true; });
    return { t: '83454NED', t2: '85099NED', d, jaren, vl: j => !!(k.vl && k.vl(j)) || !!(n.vl && n.vl(j)) };
  }
  function haal(wat, gm) {
    if (wat === 'gemiddeld') return gemiddeld(gm);
    const k = wat + gm; if (bak[k]) return bak[k];
    const t = T[wat] || T.verloop, regio = wat === 'kosten' ? 'Regio' : 'RegioS';
    return (bak[k] = Promise.all([odata(t, `startswith(${regio},'GM${gm}') and substringof('JJ',Perioden) and Perioden ge '2021JJ00'${wat === 'verloop' ? " and VerwijzerJeugdzorg eq 'T001376'" : ''}`), status(t)]).then(([r, st]) => {
      const d = {}; for (const x of r) { const j = +x.Perioden.slice(0, 4); if (wat === 'verloop') d[j] = x; else if (wat === 'verwijzer') (d[j] = d[j] || {})[x.VerwijzerJeugdzorg.trim()] = x; else (d[j] = d[j] || {})[x.VormenVanJeugdzorg.trim()] = x; }
      const waarde = j => wat === 'verwijzer' ? d[j].T001376?.TotaalBegonnenTrajecten_2 : wat === 'verloop' ? d[j].TotaalBegonnenTrajecten_2 : wat === 'kosten' ? d[j].A045561?.GerealiseerdeKosten_2 : d[j].A045560?.JongerenMetJeugdzorg_1;
      const jaren = Object.keys(d).map(Number).filter(j => waarde(j) != null).sort(); if (!jaren.length) return { t, d, jaren, st: {} };
      return { t, d, jaren, vl: j => /oorlopig/.test(st[j + 'JJ00'] || '') };
    }).catch(e => { delete bak[k]; throw e; }));
  }
  g.WOOJ = { soort, haal, VORM, KOST, VERW, BRON: { verwijzer: 'verwijzer', stroom: 'verloop', gemkosten: 'gemiddeld', aantal: 'gebruik', vorm: 'gebruik', kosten: 'kosten', reden: 'verloop', herhaald: 'verloop', duur: 'verloop' } };
})(typeof window === 'undefined' ? globalThis : window);
