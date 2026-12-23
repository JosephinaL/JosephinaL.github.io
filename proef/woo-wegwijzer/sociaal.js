// Woo-vragen over Wmo, schulden en bijstand. Cijfers live van het CBS, of uit de gegevens in schulden.html en bijstandsbudget.html zelf.
// WOOS.vind kiest het onderwerp en het soort vraag, WOOS.haal haalt op, WOOS.antwoord schrijft het antwoord.
(function (g) {
  const BASIS = g.WOO_BASIS || '../../', API = 'https://opendata.cbs.nl/ODataApi/OData/';
  const kop = v => v.split(/(?:^|\n)\s*(?:1[.)]|[-•*])\s/)[0];
  const VAST = [
    ['wacht', /^(?!.*(bezwa(ar|ren)|beroep|betaal)).*(termijn\b.*(overschr|gehaald|verstreken)|overschr\w*.*termijn\b|(binnen|buiten) de (wettelijke )?termijn)/i],
    ['contact', /correspondentie|e-?mails?\b|brie(f|ven)\b|appberichten|whatsapp|notulen|gespreksverslag|verslag(en)? van (de |het |alle )?(overleg|gesprek|vergadering|bijeenkomst)|\bmemo('?s|randum|randa)?\b|^\W*(de |het |alle )?agenda/i],
    ['regel', /verordening|beleidsregel|nadere regel/i],
    ['ervaring', /cli[eë]ntervaring|ervaringsonderzoek|tevredenheid/i],
    ['rapport', /rapportage|rapport(en)?\b|evaluatie|beleidsdocument|beleidsplan|beleidsnota|managementinformatie|onderzoek(en|srapport\w*|sresultaten)?\b|analyse|knelpunt/i],
    ['bezwaar', /bezwa(ar|ren)|beroepszaken|beroepschrift|\bberoep\b|klacht|uitspra(ak|ken)\b|\brechters?\b/i]
  ];
  const O = {
    wmo: {
      n: 'Wmo', k: /\bwmo|maatschappelijke ondersteuning|huishoudelijke|zorgaanbieder/i, t: /Wmo/, pagina: ['wmo.html', 'Wmo per wijk'], kw: 'Wmo', regel: 'maatschappelijke ondersteuning',
      re: /\bwmo|maatschappelijke ondersteuning|huishoudelijke (hulp|ondersteuning)|hulp bij (het|de) huishoud|beschermd wonen|scootmobiel|traplift|maatwerkvoorziening/i,
      s: [...VAST,
        ['wacht', /wachttijd|wachtlijst|wachtend|wacht(en)? (op|tot)|nog wacht|doorlooptijd|(besl|behandel)\w*termijn|hoe lang/i],
        ['bijdrage', /eigen bijdrage|abonnementstarief/i],
        ['controle', /fraude|misbruik|rechtmatigheid|toezicht|controle|boete|sanctie|opgelegd|terugvorder|teruggevorderd/i],
        ['aanvraag', /aanvra(ag|gen)|aangevraagd|melding|gemeld|toegekend|toekenning|toegewezen|afgewezen|afwijzing|beschikking|indicatie|herindicatie/i],
        ['aanbieder', /aanbieder|contract|inkoop|aanbested|gunning|offerte|tarie/i],
        ['uitvoering', /uitvoeringskosten|apparaatskosten|personeelskosten|formatie|\bfte/i],
        ['kosten', /uitgaven|kosten|budget|bedrag|\blasten\b|financi[eë]le (lasten|middelen|resultaten)/i],
        ['pgb', /\bpgb|persoonsgebonden|zorg in natura/i],
        ['reden', /reden|be[eë]indig|stopgezet|gestopt/i],
        ['stroom', /instroom|uitstroom|nieuwe (cli|voorz)|gestart/i],
        ['leeftijd', /leeftijd|ouder dan|jonger dan|65|75|85/i],
        ['vorm', /huishoud|begeleiding|dagbesteding|hulpmiddel|rolstoel|scootmobiel|vervoer|woningaanpassing|woonvoorziening|beschermd wonen|opvang|\btype\b|soort|vormen? van|per (type |soort )?voorziening|uitgesplitst/i],
        ['aantal', /(aantal|hoeveel|hoe vaak)[^?]*(cli[eë]nt|inwoner|mensen|personen|gebruik|voorziening|\bwmo\b)/i]],
      bron: { aantal: ['85896NED', 'gebruik'], vorm: ['85896NED', 'gebruik'], leeftijd: ['85896NED', 'leeftijd'], kosten: ['84580NED', 'kosten'], reden: ['86061NED', 'reden'], stroom: ['86051NED', 'stroom'], aanvraag: ['86051NED', 'stroom'], pgb: ['85995NED', 'pgb'], bijdrage: ['85967NED', 'bijdrage'] }
    },
    schuld: {
      n: 'schuldhulp', k: /schuld|vroegsignal|betalingsachterst/i, t: /Schulden/, pagina: ['schulden.html', 'Schulden per wijk'], kw: 'schuldhulpverlening', regel: 'schuldhulpverlening',
      re: /schuld(hulp|en|sanering|regeling|eiser|dienst)|problematische schuld|vroegsignaler|betalingsachterstand|bewindvoering|beschermingsbewind/i,
      niet: /schuld(positie|quote)|schulden van de gemeente|gemeenteschuld|leningen/i,
      s: [...VAST,
        ['wacht', /wachttijd|wachtlijst|wachtend|doorlooptijd|(besl|behandel)\w*termijn|hoe lang|gemiddelde (duur|tijd)/i],
        ['signaal', /vroegsignal|signalen|signaal/i],
        ['uitkomst', /afgerond|succesvol|schuldenvrij|voortijdig|uitval|be[eë]indigd|resultaat|resultaten/i],
        ['aanvraag', /aanvra(ag|gen)|aangevraagd|a+n(ge)?meld|\bgemeld\b|hulpvra(ag|gen)|toegelaten|toegekend|toekenning|afgewezen|afwijzing|traject|schuldregeling|(kregen|krijgen|ontvangen|ontvingen|gebruik).*schuldhulp|schuldhulp.*(kregen|krijgen|ontvangen|ontvingen|gebruik)/i],
        ['bewind', /bewind/i],
        ['aanbieder', /aanbieder|contract|inkoop|aanbested|externe (partij|organisatie)/i],
        ['uitvoering', /uitvoeringskosten|apparaatskosten|personeelskosten|formatie|\bfte/i],
        ['kosten', /uitgaven|kosten|budget|\blasten\b|financi[eë]le (lasten|middelen|resultaten)/i],
        ['bedrag', /schuldbedrag|gemiddelde schuld|hoogte van de schuld|totale schuld/i],
        ['eiser', /schuldeiser|soort(en)? schuld|type schuld/i],
        ['wie', /leeftijd|huishoudtype|type huishoud|kenmerk|jongeren|ouderen/i],
        ['aantal', /problematisch\w* schuld|schuldenproblematiek|omvang.*schuld|(met|hebben|hadden) (\w+ )?schulden|schulden (hebben|hadden)/i],
        ['aanvraag', /(aantal|hoeveel)[^?]*schuldhulp/i]],
      bron: { aantal: ['', 'schulden'], eiser: ['', 'schulden'], wie: ['', 'schulden'] }
    },
    bijstand: {
      n: 'bijstand', k: /bijstand|participatie|naar werk|re-?integratie|inkomensondersteun|uitkering|minima|armoede/i, t: /Werk en inkomen|Schulden/, pagina: ['werkeninkomen.html', 'Werk en inkomen per wijk'], kw: 'bijstand', regel: 'Participatiewet',
      re: /bijstand|participatiewet|\bbuig\b|inkomensondersteun|inkomensregeling|inkomenstoeslag|minimaregeling|niet-gebruik|recht (hebben|heeft) op (gemeentelijke )?regelingen|participatievoorziening|werkervaringsplaats|re-?integratie|uitkeringsgerechtigd|loonkostensubsid|beschut werk|tegenprestatie/i,
      s: [...VAST,
        ['bijzonder', /bijzondere bijstand|minimaregeling|inkomenstoeslag|inkomensregeling|niet-?gebruik|geen gebruik|recht (hebben|heeft) op/i],
        ['wacht', /wachttijd|wachtlijst|doorlooptijd|(besl|behandel)\w*termijn|hoe lang|gemiddelde (duur|tijd)/i],
        ['aanvraag', /aanvra(ag|gen)|toegekend|afgewezen|afwijzing|toekenning/i],
        ['controle', /fraude|misbruik|sanctie|maatregel|boete|terugvorder|huisbezoek|controle|handhaving|verlaagd|verlaging|opgelegd|teruggevorderd/i],
        ['stroom', /instroom|uitstroom|(uit|in)gestroomd|stroom\w*\s+(\w+\s+)?(in|uit|door)\b|be[eë]indigd|nieuwe (uitkering|bijstand)|gestopt|aan het werk|(werk|baan) (gevonden|gekregen)|naar betaald werk|uit naar werk/i],
        ['ontheffing', /ontheffing|vrijstelling|arbeidsverplichting/i],
        ['aanbieder', /aanbieder|contract|inkoop|aanbested|externe (partij|organisatie|bureau)/i],
        ['uitvoering', /uitvoeringskosten|apparaatskosten|personeelskosten|formatie|\bfte/i],
        ['rekosten', /(kosten|uitgaven|budget|bedrag|lasten)\b.*(re-?integratie|participatievoorz|scholing|beschut werk|traject|begeleiding)/i],
        ['kosten', /uitgaven|kosten|budget|bedrag|\blasten\b|financi[eë]le (lasten|middelen|resultaten)|\bbuig\b|tekort/i],
        ['traject', /re-?integratie|traject|voorziening|loonkostensubsid|beschut werk|jobcoach|scholing/i],
        ['leefvorm', /leefvorm|alleenstaand|gezin|huishoud|paren/i],
        ['wie', /leeftijd|jongeren|ouder dan|kenmerk/i],
        ['aantal', /(aantal|hoeveel)[^?]*(bijstand|uitkering|personen|inwoners|mensen)/i]],
      bron: { aantal: ['80794ned', 'maand'], leefvorm: ['82015NED', 'maand'], traject: ['85588NED', 'maand'], kosten: ['', 'buig'], rekosten: ['', 'iv3'] }
    }
  };
  // Onderwerp van een vraag. Zonder eigen onderwerpwoord volgt de vraag de aanhef, tenzij hij duidelijk over iets anders gaat.
  // Liever geen antwoord dan een cijfer dat bij een andere vraag hoort: een kale telvraag met een onbekend woord doet niet mee.
  const VREEMD = /parke|evenement|vergunning|woningbouw|verkeer|afval|kinderopvang|leerplicht|leerling|onderwijs|horeca|inburger|jeugd|energielabel|zonnepan|\bbomen\b|bouwplan|bestemmingsplan|omgevingsplan|subsidie(?!s? loon)|\bwoz\b|\bozb\b/i;
  const BEKEND = /^(de|het|een|en|of|van|voor|in|op|aan|met|tot|bij|te|is|zijn|er|die|dat|door|over|om|uit|per|naar|als|uw|u|ook|wat|welke|hoeveel|hoe|vaak|aantal|aantallen|totaal|totale|totaalaantal|jaarlijks\w*|jaar|maand|periode|sinds|vanaf|binnen|gemeente|heeft|hebben|had|hadden|krijgt|krijgen|kregen|kreeg|ontvangt|ontvangen|ontvingen|ontving|gebruik\w*|maakt|maken|gemaakt|nu|momenteel|unieke|cli[eë]nt\w*|gebruikers?|ontwikkeling|verloop|recente?|inwoners?|mensen|personen|huishoudens?|uitkering\w*|voorziening\w*|maatwerk\w*|hulp|ondersteuning|zorg|deze|dit|afgelopen|jaren|gemiddeld|lopende|actieve|dan|meer|één|soort|type|uitgesplitst|en\/of|\d+)$/i;
  // Welke onderwerpen horen bij een vraag? Eerst de vraag zelf, dan het kopje erboven, dan pas de aanhef. Het kunnen er meer zijn.
  const niet = (k, z) => O[k].niet && O[k].niet.test(z);
  function onderwerpen(zin, verzoek, kopje) {
    const K = Object.keys(O), zelf = K.filter(k => O[k].re.test(zin) && !niet(k, zin));
    if (zelf.length) return { oms: zelf, van: 'vraag' };
    if (VREEMD.test(zin)) return null;
    const k = kopje ? K.filter(x => O[x].k.test(kopje) || O[x].re.test(kopje)) : []; if (k.length) return { oms: k, van: 'kopje' };
    if (kopje && VREEMD.test(kopje)) return null;
    const a = kop(verzoek), l = K.filter(x => O[x].re.test(a) && !niet(x, zin)); return l.length ? { oms: l, van: 'aanhef' } : null;
  }
  const VAST_TH = new Set(['contact', 'regel', 'ervaring', 'rapport', 'bezwaar', 'uitvoering']);
  // geeft per onderwerp het soort vraag; bij meer onderwerpen en geen eigen woord in de vraag: allemaal
  function vind(zin, verzoek, anders, kopje) {
    const w = onderwerpen(zin, verzoek, kopje); if (!w) return null;
    const uit = [];
    for (const om of w.oms) {
      const s = O[om].s.find(([, re]) => re.test(zin)); let th = s && s[0];
      if (w.van !== 'vraag' && anders && (!th || ['aantal', 'wie', 'vorm'].includes(th)) && anders(O[om])) continue;
      if (th && w.van !== 'vraag' && th === 'aantal' && zin.replace(/[^\p{L}\d\s/-]/gu, ' ').split(/\s+/).filter(Boolean).some(x => !BEKEND.test(x))) th = null;
      // een open cijfer alleen bij een vraag die om een cijfer vraagt
      if (th && O[om].bron[th] && g.WOOB && WOOB.aard(zin) === 'stuk') th = null;
      uit.push({ om, th: th || 'onbekend' });
    }
    if (!uit.length) return null;
    // staan er twee onderwerpen in de vraag zelf, dan volstaat het onderwerp dat er een antwoord op heeft
    const raak = uit.filter(x => x.th !== 'onbekend'), l = raak.length ? raak : uit;
    return { ...l[0], alle: VAST_TH.has(l[0].th) ? [l[0]] : l.slice(0, 2) };
  }
  // ---------- ophalen ----------
  const bak = {};
  async function odata(t, f) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
    try { const r = await fetch(`${API}${t}/${f}`, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return (await r.json()).value; } finally { clearTimeout(to); }
  }
  const rijen = (t, f) => odata(t, 'TypedDataSet?$format=json&$filter=' + encodeURIComponent(f));
  const status = t => odata(t, 'Perioden?$format=json').then(v => Object.fromEntries(v.map(x => [x.Key.trim(), x.Status]))).catch(() => ({}));
  const jaarlijks = async (t, gm, veld, extra) => {
    const [r, st] = await Promise.all([rijen(t, `startswith(RegioS,'GM${gm}') and substringof('JJ',Perioden) and Perioden ge '2021JJ00'${extra || ''}`), status(t)]), d = {};
    for (const x of r) { const j = +x.Perioden.slice(0, 4); (d[j] = d[j] || {})[x[veld].trim()] = x; }
    return { t, d, jaren: Object.keys(d).map(Number).sort(), vl: j => /oorlopig/.test(st[j + 'JJ00'] || '') };
  };
  async function kern(pagina, eind, geef) {
    const r = await fetch(BASIS + pagina); if (!r.ok) throw Error('HTTP ' + r.status);
    const h = await r.text(), a = h.indexOf("const VERSIE = '"), b = h.indexOf(eind); if (a < 0 || b < a) throw Error('rekenkern niet gevonden');
    return new Function('document', h.slice(a, b + eind.length) + '\nreturn ' + geef + ';')({ querySelector: () => ({}) });
  }
  // Iv3, jaarrekening, zelfde rekenregels als werkeninkomen.html: rijksbudget B4.3.1; uitkeringen L4.1.1 + L4.2 - B4.1.2; bijdrage aan een regeling L4.3.3
  const IV3 = { 2025: '45071NED', 2024: '45067NED', 2023: '45063NED' };
  async function iv3(gm) {
    const d = {};
    await Promise.all(Object.entries(IV3).map(async ([j, t]) => {
      const r = await fetch(`https://dataderden.cbs.nl/ODataApi/OData/${t}/TypedDataSet?$format=json&$filter=${encodeURIComponent(`startswith(Gemeenten,'GM${gm}') and (startswith(TaakveldBalanspost,'6.3') or startswith(TaakveldBalanspost,'6.4') or startswith(TaakveldBalanspost,'6.5')) and Verslagsoort eq '${j}X005'`)}`); if (!r.ok) throw Error('HTTP ' + r.status);
      const o = { budget: 0, uitk: 0, subs: 0, verhaal: 0, gr: 0, wsw: null, arb: null }; let vol = false;
      for (const x of (await r.json()).value) {
        const tv = x.TaakveldBalanspost.trim(), c = (x.Categorie ?? x.Categorieen).trim(), v = x.k_2ePlaatsing_2 ?? x.k_1ePlaatsing_1; if (v == null) continue;
        if (tv === '6.4' && c[0] === 'L') o.wsw = (o.wsw || 0) + v; else if (tv === '6.5' && c[0] === 'L') o.arb = (o.arb || 0) + v;
        else if (tv === '6.3') { const k = { 'B4.3.1': 'budget', 'L4.1.1': 'uitk', 'L4.2': 'subs', 'B4.1.2': 'verhaal', 'L4.3.3': 'gr' }[c]; if (k) { o[k] += v; vol = true; } }
      }
      o.lasten = vol ? o.uitk + o.subs - o.verhaal : null; o.zelf = vol && o.uitk + o.gr > 0 && o.gr / (o.uitk + o.gr) < .1;
      if (vol || o.arb != null) d[j] = o;
    }));
    return { d, jaren: Object.keys(d).map(Number).sort() };
  }
  const PGB = { 2025: '86157NED', 2024: '85995NED', 2023: '86182NED', 2022: '86181NED', 2021: '86180NED' };
  const HAAL = {
    gebruik: gm => jaarlijks('85896NED', gm, 'TypeMaatwerkvoorziening', " and Geslacht eq 'T001038' and KenmerkenVanPersonen eq 'T009002'"),
    leeftijd: gm => jaarlijks('85896NED', gm, 'KenmerkenVanPersonen', " and Geslacht eq 'T001038' and TypeMaatwerkvoorziening eq 'T001024'"),
    kosten: async gm => { const [k, c] = await Promise.all([jaarlijks('84580NED', gm, 'MaatwerkvoorzieningenType'), haal('wmo', 'aantal', gm).catch(() => null)]); return { ...k, cl: c }; },
    reden: gm => jaarlijks('86061NED', gm, 'RedenBeeindiging'),
    stroom: gm => jaarlijks('86051NED', gm, 'TypeMaatwerkvoorziening'),
    bijdrage: async gm => { const d = await jaarlijks('85967NED', gm, 'RegioS', " and Leeftijd eq '20300' and BrutoHuishoudinkomen eq 'T001226' and SamenstellingHuishouden eq 'T001139'"); return d; },
    pgb: async gm => { const d = {}, vl = {}; await Promise.all(Object.entries(PGB).slice(-3).map(async ([j, t]) => { const [r, st] = await Promise.all([rijen(t, `startswith(Wijken,'GM${gm}') and Perioden eq '${j}JJ00'`), status(t)]); if (r.length) d[j] = Object.fromEntries(r.map(x => [x.Financieringsvorm.trim(), x])); vl[j] = /oorlopig/.test(st[j + 'JJ00'] || ''); })); return { t: PGB[Math.max(...Object.keys(d))], d, jaren: Object.keys(d).map(Number).sort(), vl: j => vl[j] }; },
    schulden: async gm => { const K = await (bak.sch = bak.sch || kern('schulden.html', 'const NL = D.NL;', '{ D, NL, JAREN_NIEUW, EISERS, KENM, PEIL }').catch(e => { bak.sch = null; throw e; })); if (!K.D[gm]) throw Error('gemeente onbekend'); return { ...K, o: K.D[gm] }; },
    buig: async gm => { const K = await (bak.bu = bak.bu || kern('bijstandsbudget.html', 'const byCode = new Map(R.map(o => [o.c, o]));', '{ byCode }').catch(e => { bak.bu = null; throw e; })); const o = K.byCode.get(gm === '1696' ? '0402' : gm); if (!o) throw Error('gemeente onbekend'); return { o, iv: await iv3(gm).catch(() => null) }; },
    iv3: async gm => ({ iv: await iv3(gm) }),
    maand: async (gm, t) => {
      const extra = t === '82015NED' ? " and UitkeringenInRelatieMetDeAOW eq '90210'" : t === '85588NED' ? " and StatusVoorziening eq 'A048171'" : '';
      const r = await rijen(t, `startswith(RegioS,'GM${gm}') and substringof('MM',Perioden) and Perioden ge '2021MM12'${extra}`), d = {};
      for (const x of r) { const p = x.Perioden.trim(); if (t === '85588NED') (d[p] = d[p] || {})[x.TypeReIntegratieParticipatievoorz.trim()] = x.ReIntegratieParticipatievoorzieningen_1; else d[p] = x; }
      const w = p => t === '85588NED' ? d[p].T001535 : t === '82015NED' ? d[p].AantalBijstandsuitkeringen_1 : d[p].BijstandTotDeAOWLeeftijd_7;
      return { t, d, per: Object.keys(d).filter(p => w(p) != null).sort() };
    }
  };
  function haal(om, th, gm) {
    const [t, soort] = O[om].bron[th], k = soort + t + gm; if (bak[k]) return bak[k];
    return (bak[k] = HAAL[soort](gm, t).catch(e => { delete bak[k]; throw e; }));
  }
  // ---------- antwoorden ----------
  const LEEFT = [['41625', 'Jonger dan 30 jaar'], ['53630', '30 tot 45 jaar'], ['80201', '45 tot 60 jaar'], ['80202', '60 tot 75 jaar'], ['53975', '75 tot 85 jaar'], ['21800', '85 jaar of ouder']];
  const TYPE = [['T001024', 'Alle maatwerkvoorzieningen'], ['A019507', 'Hulp bij het huishouden'], ['A048189', 'Begeleiding'], ['A048193', 'Dagbesteding'], ['A048202', 'Rolstoelen'], ['A048203', 'Vervoer, zoals een scootmobiel'], ['A048204', 'Woonvoorzieningen'], ['A019508', 'Verblijf en opvang, zoals beschermd wonen'], ['A050370', 'Overig, niet in te delen']];
  const REDEN = [['T001065', 'Cliënten met beëindigde hulp'], ['A019608', 'Volgens plan'], ['A019604', 'Overlijden'], ['A019611', 'Verhuizing naar een andere gemeente'], ['A051809', 'Uitstroom naar ander domein, zoals de Wet langdurige zorg'], ['A051808', 'Overstap naar een andere aanbieder'], ['A046352', 'Eenzijdig door de cliënt'], ['A046351', 'Eenzijdig door de aanbieder'], ['A048029', 'Voortijdig, in overeenstemming'], ['A050174', 'Op initiatief van de gemeente'], ['A050175', 'Vanwege een wijziging'], ['A019609', 'Tijdelijk gestopt']];
  const KOST = [['A019507', 'Hulp bij het huishouden'], ['A019506', 'Ondersteuning thuis, zoals begeleiding en dagbesteding'], ['A019509', 'Hulpmiddelen en diensten'], ['A019508', 'Verblijf en opvang'], ['T001024', 'Totaal']];
  const RE_GROEP = [['Loonkostensubsidie en gesubsidieerd werk', ['A047994', 'A047995', 'A047996', 'A047997']], ['Beschut werk', ['A047998']], ['Werkplek en begeleiding', ['A047999', 'A048000', 'A048001', 'A048002', 'A048003']], ['Coaching en scholing', ['A048004', 'A048005']], ['Vrijwilligerswerk en sociale activering', ['A048006', 'A048007']], ['Overig, uitbesteed en onbekend', ['A048008', 'A048009', 'A048010', 'A048011']]];
  const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], MNL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  // vaste teksten voor wat niet open is: kaart in Indicatoren belicht (voor de bron en de velden) en wat de behandelaar moet weten
  const DICHT = {
    'wmo.start': ['Wachttijd van beschikking tot start ondersteuning', 'Wachtlijsten houden vaak de aanbieders zelf bij. Tel die niet zomaar op: iemand kan bij meer aanbieders op de lijst staan.'],
    'wmo.wacht': ['Doorlooptijd van melding tot beschikking', 'Spreek eerst af welke dagen meetellen: vanaf de melding, de aanvraag of de beschikking. Dat maakt veel uit voor het gemiddelde.'],
    'schuld.wacht': ['Tijd tot het eerste gesprek', 'Spreek eerst af wat begin en einde is, bijvoorbeeld van aanmelding tot eerste gesprek.'],
    'schuld.duur': ['Afgesloten trajecten: schuldenvrij of stabiel', 'De lengte van een traject is de tijd tussen startdatum en einddatum. Reken alleen met afgesloten trajecten, anders komt het gemiddelde te laag uit.'],
    'bijstand.duur': [null, 'De duur is de tijd tussen ingangsdatum en einddatum. Spreek af of het gaat om uitkeringen die nog lopen of om beëindigde; dat geeft een heel ander gemiddelde.', 'inkomensvoorziening.ingangsdatum, .einddatum'],
    'schuld.aanvraag': ['Trajecten schuldhulp en schuld bij de start', 'Gemeenten leveren hier wel cijfers over aan het CBS, maar die zijn nog niet als open data gepubliceerd.'],
    'schuld.uitkomst': ['Afgesloten trajecten: schuldenvrij of stabiel', 'Spreek af wat succesvol betekent: schuldenvrij, een geslaagde schuldregeling of een stabiele situatie.'],
    'schuld.bedrag': ['Trajecten schuldhulp en schuld bij de start', 'Dit gaat alleen over mensen die hulp vroegen, niet over iedereen met schulden.'],
    'schuld.signaal': ['Vroegsignalen en bereik', 'Een huishouden kan meer signalen geven. Zeg of het om signalen of om huishoudens gaat.'],
    'bijstand.wacht': ['Doorlooptijd van een aanvraag bijstand', 'Spreek eerst af of het gaat om de tijd tot een besluit, of om hoe lang iemand een uitkering heeft.'],
    'bijstand.stroom': ['Uitstroom uit de bijstand, naar reden', 'Het CBS geeft per gemeente alleen het aantal mensen met bijstand, niet wie erbij kwam of eruit ging.'],
    'bijstand.ontheffing': ['Ontheffing en vrijstelling van de arbeidsverplichtingen', ''],
    'bijstand.bijzonder': ['Gebruik minimaregelingen en bijzondere bijstand', '']
  };
  function antwoord(v, H) {
    const { E, N, A, g, ilink, code, raadl, tender, kaart } = H, o = O[v.om], s = v.th, d = v.sd, p = [];
    const pag = (u, n) => A(ilink(u), n + (g ? ', ' + g : '')), link = pag(...o.pagina), w = x => x == null ? '–' : N(x), pc = (a, b) => Math.round(100 * a / b) + '%';
    const mln = (x, f = 1000) => x == null ? '–' : Math.abs(x / f) < 1 ? '€ ' + N(Math.round(1000 * x / f) * 1000) : '€ ' + (x / f).toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mln';
    const tabel = (koppen, rij) => `<table class="kl"><tbody>${koppen ? `<tr><td></td>${koppen.map(k => `<td>${k}</td>`).join('')}</tr>` : ''}${rij.map(([n, ...c]) => `<tr><td>${n}</td>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const bron = (t, extra) => `<p class="k">${extra || ''}Bron: ${A('https://opendata.cbs.nl/statline/#/CBS/nl/dataset/' + t + '/table', 'CBS ' + t)}. Meer hierover: ${link}.</p>`;
    const van = +(v.van || '0').slice(0, 4);
    if (v.bezig) return '<p>Bezig met ophalen…</p>';
    const open = o.bron[s];
    if (open && v.fout && s !== 'aanvraag') return `<p>De cijfers konden niet worden opgehaald. Open het instrument zelf: ${link}.</p>`;
    if (open && !d && !v.fout) return `<p>Het antwoord staat in ${link}. Klik op Zoek het antwoord.</p>`;
    if (open && d && d.jaren && s !== 'aanvraag') {
      const eerste = { gebruik: 'T001024', leeftijd: 'T009002', kosten: 'T001024', reden: 'T001065', stroom: 'T001024', pgb: 'T001029' }[open[1]], veld = { kosten: 'GerealiseerdeUitgaven_3', stroom: 'Stand_1', pgb: 'WmoClienten_5', bijdrage: 'GemeentelijkeInkomstenEigenBijdrage_1' }[open[1]] || 'WmoClienten_1';
      const val = (j, k) => { const x = d.d[j] && d.d[j][k || 'GM' + code]; return x ? x[veld] : null; };
      let J = d.jaren.filter(j => val(j, eerste) != null); const alle = J; J = J.filter(j => j >= van); if (!J.length) J = alle.slice(-1); J = J.slice(-3);
      if (!J.length) return `<p>Het CBS heeft hierover geen cijfer voor ${E(g)}. Haal het uit de eigen gegevens, of kijk in ${link}.</p>`;
      const L = J[J.length - 1], kp = J.map(j => j + (d.vl(j) ? '*' : '')), vl = J.some(d.vl) ? '* Voorlopig cijfer. ' : '', rij = l => l.filter(([k]) => J.some(j => val(j, k) != null)).map(([k, n]) => [n, ...J.map(j => w(val(j, k)))]);
      const ov = open[1] === 'gebruik' && val(L, 'A050370') > .25 * val(L, 'T001024') ? `<p>Let op: ${pc(val(L, 'A050370'), val(L, 'T001024'))} van de cliënten staat bij Overig. ${E(g)} deelt de voorzieningen dus anders in dan het CBS. De aantallen per soort zijn daardoor te laag; neem die uit de eigen gegevens.</p>` : '';
      // uitgaven gedeeld door cliënten, alleen als ernaar gevraagd wordt en de gemeente de soorten zo indeelt als het CBS
      const perClient = () => {
        if (!/per (cli[eë]nt|inwoner|gebruiker|persoon)/i.test(v.s) || !d.cl) return '';
        const c = (j, k) => { const x = d.cl.d[j] && d.cl.d[j][k]; return x ? x.WmoClienten_1 : null; }, scheef = c(L, 'A050370') > .25 * c(L, 'T001024'), dl = (j, k) => { const a = val(j, k), b = c(j, k); return a != null && b >= 50 ? '€ ' + N(Math.round(100 * a / b) * 10) : '–'; };
        const rr = (scheef ? [] : KOST.slice(0, 3)).concat([['A048188', 'Alles, zonder verblijf en opvang']]);
        return `<p>Gemiddeld per cliënt, uitgaven gedeeld door het aantal cliënten in dat jaar:</p>` + tabel(kp, rr.map(([k, n]) => [n, ...J.map(j => dl(j, k))])) + `<p class="k">Zelf berekend, afgerond op tientallen. Wie maar een deel van het jaar hulp had, telt ook als één cliënt.${scheef ? ' Per soort kan niet: de gemeente deelt de cliënten anders in dan het CBS.' : ''} Cliënten: ${A('https://opendata.cbs.nl/statline/#/CBS/nl/dataset/85896NED/table', 'CBS 85896NED')}.</p>`;
      };
      if (s === 'aantal') p.push(`<p><strong>${w(val(L, eerste))}</strong> inwoners van ${E(g)} gebruikten in ${L} een maatwerkvoorziening uit de Wmo.</p>`, tabel(kp, [['Wmo-cliënten', ...J.map(j => w(val(j, eerste)))], ['Per 1.000 inwoners', ...J.map(j => w(d.d[j][eerste].WmoClientenPer1000Inwoners_2))]]), '<p class="k">Geteld is wie in dat jaar op enig moment hulp kreeg. Voorzieningen zonder aanvraag, zoals een inloop, tellen niet mee.</p>');
      else if (s === 'vorm') p.push(`<p>Wmo-cliënten in ${E(g)}, per soort voorziening:</p>`, tabel(kp, rij(TYPE)), ov, '<p class="k">Niet optellen: iemand kan meer voorzieningen hebben. Een streepje betekent dat het CBS geen aantal toont.</p>');
      else if (s === 'leeftijd') p.push(`<p>Wmo-cliënten in ${E(g)}, naar leeftijd:</p>`, tabel(kp, rij([...LEEFT, ['T009002', 'Totaal']])));
      else if (s === 'kosten') { const q = d.d[L].T001024; p.push(`<p><strong>${mln(q.GerealiseerdeUitgaven_3)}</strong> gaf ${E(g)} in ${L} uit aan maatwerkvoorzieningen uit de Wmo${q.BegroteUitgaven_1 != null ? `. Begroot was ${mln(q.BegroteUitgaven_1)}` : ''}.</p>`, tabel(kp, KOST.filter(([k]) => J.some(j => val(j, k) != null)).map(([k, n]) => [n, ...J.map(j => mln(val(j, k)))]).concat([['Begroot, totaal', ...J.map(j => mln(d.d[j].T001024.BegroteUitgaven_1))]])), perClient(), `<p class="k">Zonder de kosten van de uitvoering. ${val(L, 'A019508') == null ? 'Verblijf en opvang is niet opgegeven; vaak betaalt een centrumgemeente dat voor de regio. ' : ''}Een streepje betekent: niet opgegeven. De uitgaven in ${link} komen uit de jaarrekening en kunnen daarom anders zijn.</p>`); }
      else if (s === 'reden') p.push(`<p><strong>${w(val(L, eerste))}</strong> inwoners van ${E(g)} hadden in ${L} een voorziening die stopte.</p>`, tabel(kp, rij(REDEN)), '<p class="k">Iemand kan bij meer redenen meetellen. Het CBS is met deze tabel gestopt; na 2025 komen er geen nieuwe cijfers bij.</p>');
      else if (s === 'stroom') p.push(`<p>Wmo-voorzieningen in ${E(g)}:</p>`, tabel(kp, [['Begonnen', 'Instroom_2'], ['Gestopt', 'Uitstroom_3'], ['Aantal voorzieningen', 'Stand_1']].map(([n, f]) => [n, ...J.map(j => w(d.d[j].T001024[f]))])), '<p>Dit zijn voorzieningen, geen inwoners: iemand kan er meer hebben.</p>');
      else if (s === 'pgb') { const x = val(L, 'A019510'), z = val(L, 'A019512'); p.push(x != null && z != null ? `<p><strong>${N(x + z)}</strong> Wmo-cliënten in ${E(g)} hadden in ${L} een persoonsgebonden budget, alleen of naast zorg in natura (${pc(x + z, val(L, 'T001029'))}).</p>` : `<p>Voor ${E(g)} toont het CBS niet alle aantallen, omdat ze klein zijn.</p>`, tabel(kp, rij([['A019510', 'Alleen persoonsgebonden budget'], ['A019512', 'Budget en zorg in natura'], ['A019511', 'Alleen zorg in natura'], ['A051807', 'Alleen anders'], ['A051810', 'Anders, met budget of natura'], ['T001029', 'Alle Wmo-cliënten']])), '<p class="k">Welk bedrag met deze budgetten gemoeid is, staat hier niet in.</p>'); }
      else p.push(`<p><strong>${mln(val(L), H.bijdrageDeler || 1000)}</strong> ontving ${E(g)} in ${L} aan eigen bijdragen voor de Wmo.</p>`, tabel(kp, [['Eigen bijdragen', ...J.map(j => mln(val(j), H.bijdrageDeler || 1000))]]), '<p class="k">Zonder verblijf en opvang. Het CAK int de eigen bijdragen.</p>');
      p.push(bron(d.t, vl)); return p.join('');
    }
    if (open && open[1] === 'maand' && d) {
      if (!d.per.length) return `<p>Het CBS heeft hierover geen cijfer voor ${E(g)}. Haal het uit de eigen gegevens.</p>`;
      const L = d.per[d.per.length - 1], P = d.per.filter(x => /MM12$/.test(x) && +x.slice(0, 4) >= Math.max(van - 1, +L.slice(0, 4) - 3) && x !== L).slice(-3).concat(L), kn = P.map(x => MND[+x.slice(6) - 1] + ' ' + x.slice(0, 4)), wL = MNL[+L.slice(6) - 1] + ' ' + L.slice(0, 4);
      if (s === 'aantal') p.push(`<p><strong>${N(d.d[L].BijstandTotDeAOWLeeftijd_7)}</strong> inwoners van ${E(g)} hadden eind ${wL} bijstand.</p>`, tabel(kn, [['Personen met bijstand', ...P.map(x => w(d.d[x].BijstandTotDeAOWLeeftijd_7))]]), '<p class="k">Personen tot de AOW-leeftijd met een algemene bijstandsuitkering uit de Participatiewet. Een paar telt als twee personen en één uitkering.</p>');
      else if (s === 'leefvorm') p.push(`<p><strong>${N(d.d[L].AantalBijstandsuitkeringen_1)}</strong> bijstandsuitkeringen in ${E(g)}, eind ${wL}:</p>`, tabel(kn, [['Alleenstaande', 'LeefvormAlleenstaande_2'], ['Alleenstaande ouder', 'LeefvormAlleenstaandeOuder_3'], ['Paar', 'LeefvormEchtPaar_4'], ['Alle uitkeringen', 'AantalBijstandsuitkeringen_1']].map(([n, f]) => [n, ...P.map(x => w(d.d[x][f]))])), '<p class="k">Tot de AOW-leeftijd. Dit zijn uitkeringen, geen personen.</p>');
      else p.push(`<p><strong>${N(d.d[L].T001535)}</strong> voorzieningen voor re-integratie en participatie liepen er eind ${wL} in ${E(g)}.</p>`, tabel(kn, [...RE_GROEP.map(([n, ks]) => [n, ...P.map(x => w(ks.reduce((a, k) => a + (d.d[x][k] || 0), 0)))]), ['Totaal', ...P.map(x => w(d.d[x].T001535))]]), '<p>Dit zijn voorzieningen, geen personen: iemand kan er meer hebben. Hoeveel mensen daarna werk vonden, staat alleen in de eigen gegevens.</p>');
      p.push(bron(d.t, 'Afgerond op tientallen. ')); return p.join('');
    }
    if (open && open[1] === 'buig' && d) {
      const x = d.o; return `<p><strong>${mln(x.best25, 1e6)}</strong> gaf ${E(g)} in 2025 uit aan bijstandsuitkeringen, en ${mln(x.lks25, 1e6)} aan loonkostensubsidies.</p>` + (() => {
        const iv = d.iv, J = iv ? iv.jaren.filter(j => iv.d[j].lasten != null) : []; if (!J.length) return '';
        const zelf = J.every(j => iv.d[j].zelf);
        return `<p>Per jaar, uit de jaarrekening:</p>` + tabel(J, [['Budget van het Rijk', ...J.map(j => mln(iv.d[j].budget))], ['Uitkeringen en loonkostensubsidie', ...J.map(j => mln(iv.d[j].lasten))], ...(zelf ? [['Verschil', ...J.map(j => (iv.d[j].budget >= iv.d[j].lasten ? '+ ' : '− ') + mln(Math.abs(iv.d[j].budget - iv.d[j].lasten)))]] : [])]) + (zelf ? '<p>Het verschil is een indicatie, geen vastgesteld tekort of overschot. In de uitgaven zitten ook bijzondere bijstand en minimaregelingen, en die betaalt de gemeente zelf.' + (J.includes(2023) ? ' In 2023 zit er ook de energietoeslag in; daarvoor kwam het geld uit een andere pot.' : '') + '</p>' : '<p>Een samenwerking met andere gemeenten betaalt hier een deel van de uitkeringen. Budget en uitgaven zijn daarom niet met elkaar te vergelijken.</p>');
      })() + `<p>Het budget voor latere jaren:</p>` + tabel(null, [['Rijksbudget 2026, definitief', mln(x.deft26, 1e6)], ['Rijksbudget 2027, voorlopig', mln(x.tot27, 1e6)]]) + `<p>De kosten van de uitvoering, zoals personeel, zitten hier niet in. Die staan in de eigen financiële administratie.</p><p class="k">Bron: ministerie van SZW, via ${pag('bijstandsbudget.html', 'BUIG-budget per gemeente')}. Jaarrekening: CBS, Iv3, taakveld 6.3, via ${link}.</p>`;
    }
    if (open && open[1] === 'iv3' && d) {
      const iv = d.iv, J = iv.jaren.filter(j => iv.d[j].arb != null || iv.d[j].wsw != null), L = J[J.length - 1]; if (!J.length) return `<p>Geen open cijfer voor ${E(g)}. Haal het uit de financiële administratie.</p>`;
      return `<p><strong>${mln(iv.d[L].arb)}</strong> gaf ${E(g)} in ${L} uit aan arbeidsparticipatie, vooral re-integratie.</p>` + tabel(J, [['Arbeidsparticipatie', ...J.map(j => mln(iv.d[j].arb))], ['Sociale werkvoorziening en beschut werk', ...J.map(j => mln(iv.d[j].wsw))]]) + `<p>Per soort voorziening zijn de kosten niet open. Die staan in de eigen financiële administratie. Loonkostensubsidies boeken veel gemeenten bij de bijstand, dus die zitten hier vaak niet in.</p><p class="k">Bron: CBS, Iv3, jaarrekening, taakveld 6.4 en 6.5, via ${link}.</p>`;
    }
    if (open && open[1] === 'schulden' && d) {
      const x = d.o, j = d.PEIL, n = x.nieuw[j], J = d.JAREN_NIEUW.filter(y => y >= Math.max(van, j - 3) && x.nieuw[y]).slice(-4);
      if (!n) return `<p>Het CBS heeft hierover geen cijfer voor ${E(g)}. Zie ${link}.</p>`;
      const pr = q => q == null ? '–' : q.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
      if (s === 'aantal') p.push(`<p><strong>${w(n.n)}</strong> huishoudens in ${E(g)} hadden op 1 januari ${j} geregistreerde problematische schulden, ${pr(n.p)} van alle huishoudens.</p>`, tabel(J, [['Huishoudens', ...J.map(y => w(x.nieuw[y].n))], ['Aandeel', ...J.map(y => pr(x.nieuw[y].p))]]), x.lang != null ? `<p>Daarvan hadden ${w(x.lang)} huishoudens die schulden drie jaar op rij.</p>` : '');
      else if (s === 'eiser') p.push(`<p>Huishoudens met een problematische schuld in ${E(g)}, per schuldeiser, op 1 januari ${j}:</p>`, tabel(null, d.EISERS.map((e, i) => [E(e), x.eisers[i]]).filter(r => r[1] != null).sort((a, b) => b[1] - a[1]).map(r => [r[0], w(r[1])])), '<p class="k">Niet optellen: een huishouden kan meer schuldeisers hebben.</p>');
      else { let i = 0; const blok = d.KENM.map(k => { const r = k.rijen.map(t => [t, x.kenm[i++]]); return [k, r]; }).filter(([k]) => /leeftijd|jongeren|ouder/i.test(v.s) ? k.id === 'wieLeeftijd' : k.id === 'wieHuish' || k.id === 'wieLeeftijd'); blok.forEach(([k, r]) => p.push(`<p>${E(k.t)} bij huishoudens met problematische schulden in ${E(g)}:</p>`, tabel(null, r.map(([t, q]) => [E(t), pr(q && q.met)])))); p.push('<p class="k">De leeftijd gaat over één volwassene per huishouden.</p>'); }
      p.push(`<p>Alleen wat in registers staat, zoals bij de Belastingdienst en het CAK. Huurschuld en schulden bij webwinkels ontbreken. Dit zegt ook niet wie hulp krijgt.</p>`, `<p class="k">Bron: CBS, Schuldenproblematiek in beeld, via ${link}.</p>`); return p.join('');
    }
    const sub = s !== 'wacht' ? s : v.om === 'wmo' ? (/doorlooptijd|besl|melding|termijn/i.test(v.s) ? s : 'start') : v.om === 'schuld' ? (/traject/i.test(v.s) && !/gesprek|aanvra|aanmeld|besl/i.test(v.s) ? 'duur' : s) : /\bduur\b|hoe lang/i.test(v.s) && !/aanvra|besl/i.test(v.s) ? 'duur' : s;
    const dicht = DICHT[v.om + '.' + sub], k = dicht && (dicht[0] ? kaart(dicht[0]) : { r: 'Eigen registratie werk en inkomen.', g: dicht[2] });
    if (s === 'aanvraag' && v.om === 'wmo') { const L = d && d.jaren && d.jaren.filter(j => d.d[j].T001024 && d.d[j].T001024.Instroom_2 != null).pop(); p.push('<p>Geen antwoord in open bronnen. Meldingen, aanvragen en afwijzingen staan in de registratie van de Wmo-toegang.</p>', /reden|datum/i.test(v.s) ? '' : /\bpgb|persoonsgebonden/i.test(v.s) ? '<p>Wat wel open is: hoeveel mensen een persoonsgebonden budget hebben, niet hoeveel het aanvroegen. Zie ' + link + '.</p>' : L ? `<p>Wat er het dichtst bij komt: in ${L} begonnen in ${E(g)} ${N(d.d[L].T001024.Instroom_2)} voorzieningen. Dat is iets anders dan het aantal toegekende aanvragen: één besluit kan over meer voorzieningen gaan.</p>` + (/type|soort|voorziening|uitgesplitst/i.test(v.s) ? tabel(null, [['A019507', 'Hulp bij het huishouden'], ['A019506', 'Ondersteuning thuis'], ['A019509', 'Hulpmiddelen en diensten'], ['A019508', 'Verblijf en opvang'], ['A050370', 'Overig']].filter(([k]) => d.d[L][k] && d.d[L][k].Instroom_2 != null).map(([k, n]) => [n + ', begonnen in ' + L, w(d.d[L][k].Instroom_2)])) : '') + bron('86051NED') : '');
      if (/reden/i.test(v.s)) p.push('<p>Kijk of de reden van een afwijzing apart wordt bijgehouden. Staat die alleen in de brief, dan hoeft de gemeente er geen overzicht van te maken; zeg dat dan.</p>');
      if (/datum/i.test(v.s)) p.push('<p>Een lijst per aanvraag gaat over personen, ook zonder naam. Vraag de verzoeker of aantallen per maand of een gemiddelde duur genoeg zijn, en leg een lijst eerst voor aan de privacyfunctionaris.</p>'); }
    else if (s === 'onbekend') p.push(`<p>Geen open cijfer gevonden dat precies bij deze vraag past. Vraag het na bij de vakafdeling.</p>`, `<p class="k">Wat er over dit onderwerp wel open is, staat in ${link}.</p>`);
    else if (s === 'aanvraag' && v.om === 'bijstand') p.push('<p>Geen antwoord in open bronnen. Aanvragen, toekenningen en afwijzingen staan in de eigen registratie van werk en inkomen.</p>', `<p class="k">Hoeveel mensen bijstand hebben, staat wel open: ${link}.</p>`);
    else if (dicht) p.push(`<p>Geen antwoord in open bronnen. ${k ? 'Haal het uit: ' + E(k.r) : 'Haal het uit de eigen gegevens.'}</p>`, dicht[1] ? `<p>${dicht[1]}</p>` : '', s === 'bijzonder' ? `<p>Welke regelingen de gemeente heeft, en tot welk inkomen: ${pag('minimaregelingen.html', 'Minimaregelingen per gemeente')}.</p>` + (/uitgaven|kosten|bedrag/i.test(v.s) ? '<p>De bedragen staan in de financiële administratie. In open cijfers vallen ze samen met de bijstand.</p>' : /niet-?gebruik|geen gebruik|recht (hebben|heeft)/i.test(v.s) ? '<p>Niet-gebruik is altijd een schatting. De gemeente ziet wie een regeling gebruikt, niet wie er recht op heeft en het laat liggen. Is die schatting nooit gemaakt, zeg dat dan.</p>' : '') : v.om === 'schuld' && s !== 'signaal' ? `<p class="k">Hoeveel huishoudens schulden hebben, staat wel open: ${link}.</p>` : v.om === 'bijstand' && s === 'stroom' ? `<p class="k">Het aantal per maand staat in ${link}.</p>` : '');
    else if (s === 'controle') p.push(`<p>Geen antwoord in open bronnen bekend. Vraag het op bij ${v.om === 'bijstand' ? 'handhaving van werk en inkomen' : 'de toezichthouder Wmo'}.</p>`, '<p>Geef bij kleine aantallen geen verdere uitsplitsing, zodat niemand te herkennen is.</p>', raadl(v));
    else if (s === 'uitvoering') p.push('<p>Geen antwoord in open bronnen. Haal het uit de financiële administratie en de formatie van de afdeling. In open cijfers zijn de kosten van één afdeling niet te zien.</p>', raadl(v));
    else if (s === 'bezwaar' && /klacht/i.test(v.s) && !/bezwa|beroep/i.test(v.s)) p.push('<p>Geen antwoord in open bronnen. Vraag het op bij de klachtencoördinator. Aantallen staan soms in een jaarverslag aan de raad.</p>', raadl(v), '<p>Een klacht over een aanbieder gaat vaak naar die aanbieder zelf. De gemeente kent dus niet alle klachten; zeg dat erbij.</p>', '<p class="k">Een klacht gaat over één persoon. Leg stukken daarover eerst voor aan de jurist.</p>');
    else if (s === 'bezwaar') p.push('<p>Geen antwoord in open bronnen. Vraag het op bij juridische zaken of de bezwaarcommissie. Aantallen staan vaak in een jaarverslag aan de raad.</p>', raadl(v), '<p class="k">De bezwaarschriften zelf gaan over één persoon. Leg die eerst voor aan de jurist.</p>');
    else if (s === 'aanbieder') p.push('<p>Geen antwoord in open bronnen. De lijst van aanbieders en de contracten liggen bij inkoop, betalingen staan in de financiële administratie.</p>', tender(), '<p class="k">Prijzen en werkwijze van een bedrijf kunnen vertrouwelijk zijn. Leg dat voor aan de jurist.</p>');
    else if (s === 'kosten') p.push('<p>Geen antwoord in open bronnen. In de begroting valt schuldhulpverlening samen met bijstand en armoedebeleid onder één post. Haal het uit de financiële administratie.</p>', raadl(v));
    else if (s === 'bewind') p.push('<p>Geen cijfer per gemeente bekend in open bronnen. De rechtbank stelt bewind in. De gemeente weet alleen voor wie zij bijzondere bijstand voor de kosten betaalt.</p>');
    else if (s === 'wie') p.push(`<p>Haal de leeftijden uit de eigen registratie. Het totale aantal mensen met bijstand is wel open: ${link}.</p>`, /jong/i.test(v.s) ? `<p>Voor jongeren van 15 tot 27 jaar geeft het CBS wel het aandeel met bijstand: ${A('https://jmopendata.cbs.nl/#/JM/nl/dataset/20397NED/table', 'CBS 20397NED')}.</p>` : '');
    else if (s === 'ervaring' && v.om !== 'wmo') p.push('<p>Kijk eerst of het onderzoek naar de raad is gestuurd; dan is het al openbaar. Anders ligt het bij de vakafdeling. Een onderzoek onder inwoners staat soms ook op de website van de gemeente.</p>', raadl(v));
    else if (s === 'ervaring') p.push(`<p>De gemeente laat elk jaar onderzoek doen onder Wmo-cliënten. Uitkomsten staan op ${A('https://www.waarstaatjegemeente.nl', 'waarstaatjegemeente.nl')}. Het rapport zelf ging vaak naar de raad.</p>`, raadl(v));
    else if (s === 'rapport') p.push('<p>Kijk eerst wat al naar de raad is gestuurd, ook van de rekenkamer; dat is al openbaar. De rest ligt bij de vakafdeling.</p>', raadl(v));
    else p.push('<p>Geen antwoord in open bronnen. Zoek in het postregister, het zaaksysteem en de mailboxen.</p><p class="k">Dossiers van inwoners bevatten persoonsgegevens. Leg dit eerst voor aan de jurist of de privacyfunctionaris.</p>', /intern|tussen .*(afdeling|medewerker)/i.test(v.s) ? '<p class="k">Staan er persoonlijke beleidsopvattingen in, dan gelden aparte regels (artikel 5.2 van de Woo).</p>' : '');
    return p.join('');
  }
  const DOSSIER = new Set(['contact', 'rapport', 'bezwaar', 'ervaring']);
  function route(om, th) {
    if (DOSSIER.has(th)) return ['dossier', th === 'contact' ? 'Er wordt gevraagd naar contacten of berichten. Die staan nooit in open data.' : th === 'bezwaar' ? 'Bezwaren en klachten staan niet in open data.' : 'Interne stukken staan niet in open data. Wat naar de raad ging, is wel openbaar.'];
    if (O[om].bron[th] && !(om === 'wmo' && th === 'aanvraag')) return ['openbaar', th === 'kosten' ? 'De uitgaven per gemeente zijn openbaar.' : 'Het CBS publiceert dit per gemeente.'];
    return ['intern', 'Hiervoor is geen open cijfer per gemeente bekend.'];
  }
  g.WOOS = { VREEMD, O, vind, onderwerpen, haal, antwoord, route, bron: (om, th) => !!O[om].bron[th] };
})(typeof window === 'undefined' ? globalThis : window);
