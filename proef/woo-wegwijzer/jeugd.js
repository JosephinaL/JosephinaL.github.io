// Woo-vragen over jeugdhulp. Live uit dezelfde CBS-tabellen als Jeugdzorg per wijk (Beleidsinformatie Jeugd, kosten jeugdzorg); aantallen zoals het CBS ze geeft.
(function (g) {
  const API = 'https://opendata.cbs.nl/ODataApi/OData/', T = { gebruik: '85099NED', verloop: '85097NED', kosten: '83454NED' };
  const JEUGD = /jeugdhulp|jeugdzorg|jeugdwet|jeugdig|jeugdbescherm|jeugdreclass|pleegzorg/i;
  const SOORT = [
    ['contact', /correspondentie|e-?mails?\b|brie(f|ven)\b|appberichten|whatsapp|notulen|gespreksverslag/i],
    ['rapport', /rapportage|rapport\b|evaluatie|beleidsdocument|managementinformatie|onderzoek|knelpunt/i],
    ['aanbieder', /aanbieder|contract|inkoop|aanbested/i],
    ['kosten', /uitgaven|kosten|budget|bedrag|\blasten\b|financi/i],
    ['wacht', /wachttijd|wachtlijst|wachtenden|wachten/i],
    ['reden', /voortijdig|reden (van|voor)|uitval|be[eë]indigd.*reden/i],
    ['herhaald', /opnieuw|herhaald|terugkeer|terugval/i],
    ['duur', /\bduur\b|hoe lang|doorlooptijd|looptijd/i],
    ['vorm', /verblijf|pleegzorg|ambulant|specialistisch|\bvormen?\b|\btype\b|soort(en)? (jeugd)?hulp/i],
    ['aantal', /aantal|hoeveel|jeugdigen/i]
  ];
  const kop = v => v.split(/\n\s*(?:1[.)]|[-•*])\s/)[0];
  // zonder het woord jeugd telt een vraag alleen mee als de aanhef over jeugd gaat en de vraag geen eigen onderwerp heeft
  function soort(zin, verzoek, eigen) {
    if (!JEUGD.test(zin) && (eigen || !JEUGD.test(kop(verzoek)))) return null;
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
  function haal(wat, gm) {
    const k = wat + gm; if (bak[k]) return bak[k];
    const t = T[wat], regio = wat === 'kosten' ? 'Regio' : 'RegioS';
    return (bak[k] = Promise.all([odata(t, `startswith(${regio},'GM${gm}') and substringof('JJ',Perioden) and Perioden ge '2021JJ00'${wat === 'verloop' ? " and VerwijzerJeugdzorg eq 'T001376'" : ''}`), status(t)]).then(([r, st]) => {
      const d = {}; for (const x of r) { const j = +x.Perioden.slice(0, 4); if (wat === 'verloop') d[j] = x; else (d[j] = d[j] || {})[x.VormenVanJeugdzorg.trim()] = x; }
      const waarde = j => wat === 'verloop' ? d[j].TotaalBegonnenTrajecten_2 : wat === 'kosten' ? d[j].A045561?.GerealiseerdeKosten_2 : d[j].A045560?.JongerenMetJeugdzorg_1;
      const jaren = Object.keys(d).map(Number).filter(j => waarde(j) != null).sort(); if (!jaren.length) return { t, d, jaren, st: {} };
      return { t, d, jaren, vl: j => /oorlopig/.test(st[j + 'JJ00'] || '') };
    }).catch(e => { delete bak[k]; throw e; }));
  }
  g.WOOJ = { soort, haal, VORM, KOST, BRON: { aantal: 'gebruik', vorm: 'gebruik', kosten: 'kosten', reden: 'verloop', herhaald: 'verloop', duur: 'verloop' } };
})(typeof window === 'undefined' ? globalThis : window);
