// Verzoek over omgevingsvergunningen: telt de officiële bekendmakingen (KOOP, overheid.nl), live per gemeente.
// Rubriek en activiteit staan als vast veld bij elke bekendmaking; de stap (aangevraagd, verleend) komt uit de titel.
(function (g) {
  const OND = /omgevingsvergunning|vergunningverlening|vergunning(s)?aanvra|bouwvergunning|kapvergunning|sloopvergunning|omgevingsplanactiviteit/i;
  const ANDERE = /(parkeer|evenementen|exploitatie|alcohol|drank\w*|horeca|huisvestings|splitsings|onttrekkings|standplaats|ligplaats|markt|taxi|ventvergunning|water)-?vergunning|vergunning(en)? voor (evenement|horeca|standplaats)/i;
  const VREEMD = /parke|evenement|verkeer|afval|kinderopvang|leerplicht|leerling|onderwijs|horeca|inburger|jeugd|energielabel|label c\b|zonnepan|subsidie|\bwoz\b|\bozb\b|\bwmo\b|bijstand|schuld/i;
  const ADRES = /\b[A-Z][\w'’-]*(straat|weg|laan|plein|kade|dijk|singel|hof|pad|steeg)\s+\d+/;
  // een verzoek over één vergunning is een dossiervraag, geen telling
  const EEN = /\b(de|een|deze) (verleende |geweigerde |aangevraagde )?(omgevings|bouw|kap|sloop)vergunning (voor|van|aan|op|bij|met)\b/i;
  const kop = v => v.split(/(?:^|\n)\s*(?:1[.)]|[-•*])\s/)[0];
  const over = v => { const a = kop(v); return OND.test(a) && !ANDERE.test(a) && !EEN.test(a) && !ADRES.test(a); };
  const S = [
    ['contact', /e-?mails?\b|correspondentie|whatsapp|appberichten|notulen/i],
    ['rapport', /rapportage|\brapport|evaluatie|onderzoek|analyse|jaarverslag|\b(gemeente)?raad\b(?! van state)/i],
    ['tarief', /tarie(f|ven)|legesverordening/i], ['legestel', /(aantal|hoeveel|hoe vaak).*leges|leges.*(terugbetaald|teruggegeven|teruggave|kwijtgescholden|in rekening)/i], ['leges', /leges/i], ['geld', /kosten|opbrengst|budget|uitgaven|inkomsten|\bformatie|\bfte\b/i],
    ['uitspraak', /(uitkomst|uitspra|afloop).*(procedure|bezwa|beroep)|uitspra(ak|ken)\b/i], ['bezwaar', /klacht|bezwa(ar|ren)|niet-ontvankelijk|ongegrond/i], ['beroep', /beroep|rechtbank|raad van state/i], ['dwangsom', /dwangsom|bestuursdwang|\bboetes?\b/i],
    ['bijzonder', /afwijking(en)? van (de )?(reguliere|normale|gewone|standaard|vaste)/i], ['adviezen', /advie(s|zen)\b/i],
    ['regels', /criteria|criterium|instructie|werkwijze|(wijze|manier) waarop|protocol|richtlijn|beleidsregel|toetsingskader|beoordelingskader|afwegingskader|procesbeschrijving|werkproces|beoordelingsprocedure|\bbeleid\b/i],
    ['motivering', /(gemotiveerd|motivering|onderbouwing|inhoudelijke beoordeling)(?!.*(weiger|afgewezen|afwijz))/i],
    ['vertraging', /(reden|oorza).*(langer|vertrag|te laat|uitloop|achterstand)/i], ['lopend', /(nog|momenteel|op dit moment|thans).*in behandeling|openstaande|lopende (aanvra|procedure)/i],
    ['ontvangst', /ontvangstdat|datum (van|waarop).*(ontvang|ingediend)/i], ['adres', /\b(adres(sen)?|locaties?)\b.*(aanvra|vergunning|betrekking)/i], ['tussentijds', /wijziging.*(oorspronkelijk|ingediende) aanvra|tijdens de behandeling.*(gewijzigd|wijziging|aangepast)|(gewijzigd|aangepast).*tijdens de behandeling/i],
    ['voorwaarden', /voorwaarde|voorschrift/i],
    ['overzicht', /overzicht|\blijst|register\b/i], ['over', /termijn.*(overschr|verstreken|niet gehaald)|overschr\w*.*termijn|niet tijdig|te laat|van rechtswege/i],
    ['verlengd', /termijn.*(verleng|verdaag)|(verleng|verdag)\w*.*termijn/i], ['doorloop', /doorlooptijd|behandelduur|afhandel(duur|tijd)|hoe lang|behandeltijd|tijd tussen/i],
    ['aanvulling', /aanvullende (informatie|gegevens|stukken)|aangevuld|aangehouden|opgeschort|opschort/i], ['voortgang', /voortgang|behandelfase|\bfase\b|\bstatus/i],
    ['overtreding', /overtreding|zonder (de |een )?(vereiste |benodigde )?(omgevings|bouw)?vergunning|handhaving|illega/i], ['controle', /controles?\b|gecontroleerd|inspectie|toezicht|niet (overeenkomstig|volgens|conform)/i],
    ['besluiten', /verleen.*(geweiger|afgewezen)|(geweiger|afgewezen).*verleen/i], ['redenen', /(reden|grond|motiver|waarom).*(weiger|afgewezen|afwijz)|(weiger|afgewezen|afwijz).*(reden|gronden|motiver|waarom)/i], 
    ['buiten', /buiten (verdere )?behandeling|niet in behandeling/i], ['ingetrokken', /ingetrokken|intrek/i], ['gewijzigd', /gewijzigd/i],
    ['geweigerd', /geweiger|weiger|afgewezen|afwijz/i], ['verleend', /verleen|toegekend|goedgekeurd/i], ['aanvragen', /aanvra|ingediend|aangevraagd/i], ['aanvragen', /omgevingsvergunning/i]
  ];
  const TEL = new Set(['overzicht', 'adres', 'besluiten', 'verlengd', 'aanvulling', 'redenen', 'buiten', 'ingetrokken', 'geweigerd', 'verleend', 'aanvragen']);
  const MEER = /\b(aantal|aantallen|hoeveel|overzicht|lijst|register|alle|elke|welke|per|geregistreerde|redenen|gronden|adressen|locaties)\b|vergunningen|aanvragen|besluiten/i;
  function vind(zin, verzoek, kopje) {
    if (ADRES.test(zin) || EEN.test(zin) || ANDERE.test(zin)) return null;
    const zelf = OND.test(zin); if (!zelf && (!over(verzoek) || VREEMD.test(zin) || (kopje && VREEMD.test(kopje) && !OND.test(kopje)))) return null;
    const s = S.find(([, re]) => re.test(zin)); if (!s || ['contact', 'geld'].includes(s[0])) return null;
    return TEL.has(s[0]) && !MEER.test(zin) ? null : s[0];
  }
  const ROUTE = {
    aanvragen: ['openbaar', 'Gemeenten maken aanvragen en besluiten bekend op overheid.nl.'],
    over: ['intern', 'Of een termijn is overschreden, staat niet in een bekendmaking.'], doorloop: ['intern', 'De tijd tussen aanvraag en besluit staat in de eigen zaakregistratie.'],
    voortgang: ['intern', 'De voortgang van een aanvraag staat in de eigen zaakregistratie.'], voorwaarden: ['intern', 'Voorschriften staan in het besluit zelf, niet in de bekendmaking.'],
    vertraging: ['intern', 'Waarom een aanvraag langer duurt, staat alleen in de eigen zaakregistratie.'], lopend: ['intern', 'Wat nu nog loopt, weet alleen de eigen zaakregistratie.'],
    ontvangst: ['intern', 'De ontvangstdatum staat in de eigen zaakregistratie.'], tussentijds: ['intern', 'Wijzigingen tijdens de behandeling staan in de eigen zaakregistratie.'],
    motivering: ['dossier', 'De motivering staat in het besluit en in het dossier.'], uitspraak: ['dossier', 'Uitkomsten van bezwaar en beroep liggen bij juridische zaken.'],
    tarief: ['openbaar', 'De tarieven staan in de legesverordening. Die is openbaar.'], leges: ['openbaar', 'De jaarrekening geeft de leges op het taakveld wonen en bouwen.'], legestel: ['intern', 'Losse legesaanslagen staan in de eigen administratie.'],
    gewijzigd: ['intern', 'Wijzigingen staan in de eigen zaakregistratie.'],
    overtreding: ['intern', 'Overtredingen en handhaving staan in de registratie van toezicht en handhaving.'], controle: ['intern', 'Controles staan in de registratie van toezicht en handhaving.'],
    dwangsom: ['intern', 'Opgelegde sancties staan in de registratie van toezicht en handhaving.'], bezwaar: ['dossier', 'Bezwaar loopt via juridische zaken.'], beroep: ['dossier', 'Beroep loopt via juridische zaken en de rechter.'],
    rapport: ['dossier', 'Interne rapportages staan niet in open data. Wat naar de raad ging, is wel openbaar.'],
    adviezen: ['dossier', 'Adviezen zitten in het dossier van elke aanvraag.'], bijzonder: ['intern', 'Dit is alleen te zien als de gemeente het zelf bijhoudt.'], regels: ['dossier', 'Er wordt gevraagd hoe de gemeente werkt. Dat staat in stukken, niet in cijfers.']
  };
  const route = th => ROUTE[th] || ROUTE.aanvragen;

  // ---------- de stap uit de titel; staat er in het begin niets, dan de hele titel en dan de samenvatting ----------
  const STAP = [
    ['anders', /huisnummer|maatwerkvoorschrift|naamgeving|straatnaam/],
    ['rectificatie', /rectificatie/], ['bezwaar', /bezwaarschrift|(besluit|beslissing) op bezwaar|herroep/], ['melding', /geaccepteerd, melding|ingekomen melding|\bmelding(en)? (sloop|activiteit|brandveilig|milieu|gelijkwaardig|op de locatie|bijeenkomst|besluit)|^(kennisgeving )?meldingen?\b|sloopmelding|bouwmelding/],
    ['vrij', /vergunning(s)?vrij|niet (omgevings)?vergunning(s)?plichtig/], ['geweigerd', /geweiger|weigering|weigeren|afgewezen|afwijzing/], ['buiten', /buiten ?(verdere )?behandeling|niet in behandeling/],
    ['aanvulling', /aanvullende (gegevens|informatie)|opschort|opgeschort/], ['verlengd', /(verleng|verdag)\w*[^,;:]{0,40}(termijn|behandel|proceduretijd)|termijn[^,;:]{0,30}(verleng|verdaag)|verlengingsbesluit|verdagingsbesluit|^verlenging|status: verlengd/],
    ['ingetrokken', /ingetrokken|intrekking|intrekken/], ['ontwerp', /ontwerp ?-?(besluit|beschikking|omgevings|vergunning)|^ontwerp\b/],
    ['aanvraag', /^(kennisgeving )?(nieuwe )?(ingekomen |ontvangen |ingediende |binnengekomen )?aanvra(ag|gen)\b(?!.*\b(verleend|toegekend)\b)/], ['verleend', /verleend|verlenen|verlening|toestemming|toegekend/],
    ['aanvraag', /(?<!op )(?<!op de )(?<!op een )\baanvra(ag|gen)\b|aangevraagd|ingekomen|ontvangen|ingediend/]
  ];
  const klein = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  function stap(titel, abs) {
    const k = klein(titel), begin = k.split(/ voor (?:het|de|een) |[,:] ?(?:het|een) /)[0];
    for (const t of [begin, k, klein(abs)]) for (const [n, re] of STAP) { if (t !== begin && n === 'vrij' && !/^niet /.test(k)) continue; if (re.test(t)) return n; }
    return /beschikking|besluit|afgehandeld|vergunning/.test(k) ? 'besluit' : 'overig';
  }

  // ---------- ophalen ----------
  const PER = 1000, JAAR = 10000, MAX = 15000, T = (e, n) => { const x = e.getElementsByTagNameNS('*', n)[0]; return x ? x.textContent.trim() : ''; };
  async function vraag(naam, van, tot, start, max) {
    const q = `c.product-area==officielepublicaties and dt.type=="omgevingsvergunning" and dt.creator=="${naam.replace(/["\\]/g, '')}" and dt.available>="${van}" and dt.available<="${tot}" sortBy dt.available/sort.descending`;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 60000);
    try { const r = await fetch(`https://repository.overheid.nl/sru?operation=searchRetrieve&version=2.0&maximumRecords=${max}&startRecord=${start}&query=${encodeURIComponent(q)}`, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); const x = new DOMParser().parseFromString(await r.text(), 'text/xml'); if (!x.getElementsByTagNameNS('*', 'numberOfRecords')[0]) throw Error('geen antwoord'); return x; } finally { clearTimeout(t); }
  }
  const lees = x => [...x.getElementsByTagNameNS('*', 'record')].map(e => { const t = T(e, 'title'), u = T(e, 'preferredUrl'); return { id: T(e, 'identifier'), d: T(e, 'available'), t, s: stap(t, T(e, 'abstract')), a: [...new Set([...e.getElementsByTagNameNS('*', 'activiteit')].map(a => a.textContent.trim()).filter(Boolean))], u: /^https:\/\/zoek\.officielebekendmakingen\.nl\//.test(u) ? u : '' }; });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const cache = new Map();
  function haal(naam, van) {
    const nu = iso(new Date()), Y = +nu.slice(0, 4), y0 = Math.min(Y, Math.max(+(van || '').slice(0, 4) || Y - 2, Y - 9)), k = naam + y0 + nu;
    if (!cache.has(k)) { const p = laad(naam, y0, Y, nu); cache.set(k, p); p.catch(() => cache.delete(k)); }
    return cache.get(k);
  }
  async function laad(gem, y0, Y, nu) {
    const jr = []; for (let y = Y; y >= y0; y--) jr.push(y);
    let naam = gem, n = [];
    for (naam of g.WOOZ.namen(gem)) { n = await Promise.all(jr.map(async y => +T(await vraag(naam, y + '-01-01', y + '-12-31', 1, 1), 'numberOfRecords') || 0)); if (n.some(Boolean)) break; }
    // nieuwste jaar eerst; past een jaar er niet meer bij, dan stoppen we daar en zegt de pagina dat
    const jaren = [], taken = []; let som = 0, deel = null;
    for (let i = 0; i < jr.length; i++) {
      if (i && (som + n[i] > MAX || n[i] > JAAR)) break;
      const m = Math.min(n[i], JAAR); if (n[i] > JAAR) deel = jr[i]; som += m; jaren.unshift(jr[i]);
      for (let s = 1; s <= m; s += PER) taken.push([jr[i], s]);
    }
    const r = [], gez = new Set(); let t = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (t < taken.length) { const [y, s] = taken[t++]; for (const x of lees(await vraag(naam, y + '-01-01', y + '-12-31', s, PER))) if (x.id && !gez.has(x.id)) { gez.add(x.id); r.push(x); } } }));
    r.sort((a, b) => a.d < b.d ? 1 : -1);
    if (r.length < som * .99) throw Error('niet alles ontvangen: ' + r.length + ' van ' + som);
    return { r, jaren, deel, vanaf: deel && r.length ? r[r.length - 1].d : jaren[0] + '-01-01', gevraagd: y0, nu, alles: n.reduce((a, b) => a + b, 0) };
  }

  // leges: Iv3, jaarrekening, taakveld 8.3, categorie B3.7
  const geld = x => x == null ? '–' : x >= 1000 ? '€ ' + (x / 1000).toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mln' : '€ ' + (x * 1000).toLocaleString('nl-NL');
  async function leges(code) {
    const uit = {};
    await Promise.all(Object.entries({ 2025: '45071NED', 2024: '45067NED', 2023: '45063NED' }).map(async ([j, t]) => {
      const r = await fetch(`https://dataderden.cbs.nl/ODataApi/OData/${t}/TypedDataSet?$format=json&$filter=${encodeURIComponent(`startswith(Gemeenten,'GM${code}') and startswith(TaakveldBalanspost,'8.3') and Verslagsoort eq '${j}X005'`)}`); if (!r.ok) throw Error('HTTP ' + r.status);
      const x = (await r.json()).value.find(y => (y.Categorie ?? y.Categorieen).trim() === 'B3.7'), w = x && (x.k_2ePlaatsing_2 ?? x.k_1ePlaatsing_1); if (w != null) uit[j] = w;
    }));
    return uit;
  }
  // ---------- antwoord ----------
  const NM = { aanvraag: 'Aanvraag', verleend: 'Verleend', geweigerd: 'Geweigerd', buiten: 'Buiten behandeling', ingetrokken: 'Ingetrokken', verlengd: 'Beslistermijn verlengd', aanvulling: 'Aanvulling gevraagd of termijn opgeschort', ontwerp: 'Ontwerpbesluit', besluit: 'Besluit, uitkomst niet in de titel', vrij: 'Vergunningvrij', melding: 'Melding', bezwaar: 'Beslissing op bezwaar', rectificatie: 'Rectificatie', overig: 'Niet in te delen', anders: 'Geen vergunning, zoals een huisnummerbesluit' };
  const KIES = { aanvragen: ['aanvraag'], verleend: ['verleend'], geweigerd: ['geweigerd'], redenen: ['geweigerd'], buiten: ['buiten'], ingetrokken: ['ingetrokken'], verlengd: ['verlengd'], aanvulling: ['aanvulling'], adres: ['aanvraag'], besluiten: ['verleend', 'geweigerd'] };
  const ZIN = { aanvragen: ['bekendmaking van een aanvraag', 'bekendmakingen van een aanvraag'], verleend: ['bekendmaking van een verleende vergunning', 'bekendmakingen van een verleende vergunning'], geweigerd: ['bekendmaking van een geweigerde vergunning', 'bekendmakingen van een geweigerde vergunning'], buiten: ['bekendmaking over een aanvraag die buiten behandeling bleef', 'bekendmakingen over een aanvraag die buiten behandeling bleef'], ingetrokken: ['bekendmaking over een intrekking', 'bekendmakingen over een intrekking'], verlengd: ['bekendmaking van een verlengde beslistermijn', 'bekendmakingen van een verlengde beslistermijn'], aanvulling: ['bekendmaking over gevraagde aanvulling of een opgeschorte termijn', 'bekendmakingen over gevraagde aanvulling of een opgeschorte termijn'] };
  ZIN.redenen = ZIN.geweigerd; ZIN.adres = ZIN.aanvragen; ZIN.besluiten = ['bekendmaking van een verleende of geweigerde vergunning', 'bekendmakingen van een verleende of geweigerde vergunning'];
  const BESLUIT = ['verleend', 'geweigerd', 'buiten', 'besluit'];
  const alleenBesluit = z => /besluit/i.test(z) && !/aanvragen/i.test(z);
  // noemt de vraag precies één soort vergunning, dan tellen alleen die mee
  const ACT = [['kappen', /\bkap(vergunning|pen)/i], ['slopen', /sloopvergunning/i], ['bouwen', /bouwvergunning/i]];
  const activiteit = z => { const l = ACT.filter(([, re]) => re.test(z)); return l.length === 1 ? l[0][0] : ''; };
  const keuze = v => { const a = activiteit(v.s), l = keuzeStap(v); return a ? l.filter(x => x.a.includes(a)) : l; };
  const keuzeStap = v => { const k = v.th === 'overzicht' ? (alleenBesluit(v.s) ? BESLUIT : null) : KIES[v.th]; return v.vg.r.filter(x => k ? k.includes(x.s) : !['rectificatie', 'melding', 'anders'].includes(x.s)); };
  // staat bij de meeste besluiten de uitkomst niet in de titel, dan is verleend of geweigerd niet te tellen
  const telbaar = v => { if (!['verleend', 'geweigerd', 'redenen', 'besluiten'].includes(v.th)) return true; const c = k => v.vg.r.filter(x => x.s === k).length; return c('besluit') <= c('verleend') + c('geweigerd'); };
  // zonder titel: daarin staan adressen van woningen, en de download moet geen nieuwe adressenlijst worden
  const csv = v => { const q = x => { let s = String(x ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; return '\ufeff' + [['datum bekendmaking', 'stap (uit de titel)', 'activiteit', 'link'], ...keuze(v).map(x => [x.d, NM[x.s], x.a.join(', '), x.u])].map(r => r.map(q).join(';')).join('\r\n'); };
  const ZAAK = '<p class="k">In het gegevensmodel: <code>zaak.datumstart, .datumeinde, .omschrijvingresultaat; besluit.datumbesluit; statustype.statustypeomschrijving, status.datumstatusgezet</code></p>';
  const VTH = 'Milieuzaken doet vaak de omgevingsdienst; vraag het daar ook na.';
  function antwoord(v, H) {
    const { E, N, A, g: gm, raadl, dat, eerste, knop } = H, s = v.th, p = [], d = v.vg, bron = A('https://www.officielebekendmakingen.nl', 'Officiële bekendmakingen');
    if (TEL.has(s)) {
      if (v.bezig) return '<p>Bekendmakingen ophalen bij overheid.nl. Bij een grote gemeente duurt dat even…</p>';
      if (v.fout) return `<p>overheid.nl gaf geen volledig antwoord, dus hier staat geen cijfer. Probeer het later nog eens, of zoek zelf in ${bron}.</p>`;
      if (!d) return `<p>Het antwoord staat voor een deel in ${bron}. Kies een gemeente en klik op Zoek het antwoord.</p>`;
      if (!d.r.length) return `<p>Geen bekendmakingen van omgevingsvergunningen gevonden voor ${E(gm)}. Haal het uit het zaaksysteem.</p>`;
      const l = keuze(v), J = d.jaren, jr = x => +x.d.slice(0, 4), per = d.deel ? `van ${dat(d.vanaf)} tot vandaag` : J.length > 1 ? `van 1 januari ${J[0]} tot vandaag` : `in ${J[0]} tot vandaag`;
      const tab = rij => `<table class="kl"><tbody><tr><td></td>${J.map(j => `<td>${j}</td>`).join('')}</tr>${rij.map(([n, f]) => `<tr><td>${n}</td>${J.map(j => `<td>${N(d.r.filter(x => jr(x) === j && f(x)).length)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      const c = k => d.r.filter(x => x.s === k).length, blind = !telbaar(v);
      if (blind) p.push(`<p>Niet te tellen uit de bekendmakingen. Bij ${N(c('besluit'))} besluiten in ${E(gm)} staat in de titel niet of de vergunning is verleend of geweigerd. Haal het uit het zaaksysteem.</p>`, tab([['Besluit, uitkomst niet in de titel', x => x.s === 'besluit'], ['Verleend, volgens de titel', x => x.s === 'verleend'], ['Geweigerd, volgens de titel', x => x.s === 'geweigerd']]));
      else if (!l.length) p.push(`<p>Geen bekendmakingen hierover gevonden voor ${E(gm)}, ${per}. Dat betekent niet dat het nooit gebeurde: niet elke gemeente maakt deze stap bekend. Haal het uit het zaaksysteem.</p>`);
      else {
        const inl = new Set(l), hoort = x => inl.has(x);
        if (s === 'overzicht') p.push(`<p><strong>${N(l.length)}</strong> bekendmakingen over ${alleenBesluit(v.s) ? 'besluiten op aanvragen' : 'omgevingsvergunningen'} in ${E(gm)}, ${per}. De lijst heeft per bekendmaking de datum, de stap, de activiteit en een link. Het adres staat in de bekendmaking zelf.</p>`, tab([...new Set(l.map(x => x.s))].sort((a, b) => Object.keys(NM).indexOf(a) - Object.keys(NM).indexOf(b)).map(k => [NM[k], x => x.s === k])));
        else {
          p.push(`<p><strong>${N(l.length)}</strong> ${ZIN[s][l.length === 1 ? 0 : 1]}${activiteit(v.s) ? ` met de activiteit ${activiteit(v.s)}` : ''} in ${E(gm)}, ${per}.</p>`);
          const soort = /type|soort|activiteit|sloop/i.test(v.s), act = {}; if (soort) l.forEach(x => (x.a.length ? x.a : ['Niet ingevuld']).forEach(a => act[a] = (act[a] || 0) + 1));
          const top = Object.entries(act).sort((a, b) => b[1] - a[1]).map(x => x[0]);
          p.push(tab([...(s === 'besluiten' ? [['Verleend', x => x.s === 'verleend' && hoort(x)], ['Geweigerd', x => x.s === 'geweigerd' && hoort(x)]] : [['Bekendmakingen', hoort]]), ...top.map(a => [E(a[0].toUpperCase() + a.slice(1)), x => hoort(x) && (a === 'Niet ingevuld' ? !x.a.length : x.a.includes(a))])]));
          if (soort) p.push('<p class="k">Eén bekendmaking kan meer activiteiten hebben, dus tel de soorten niet op.</p>', /verbouw|gebruikswijz/i.test(v.s) ? '<p>Verbouwen valt onder bouwen. Een gebruikswijziging valt meestal onder ruimtelijke ordening. Apart zijn ze hier niet te tellen.</p>' : '');
        }
        const bl = c('besluit'), uit = c('verleend') + c('geweigerd');
        if (['verleend', 'geweigerd', 'redenen', 'besluiten'].includes(s) && bl > .05 * (bl + uit)) p.push(`<p>Let op: bij nog ${N(bl)} besluiten staat niet in de titel of de vergunning is verleend of geweigerd. Het echte aantal ligt dus waarschijnlijk hoger.</p>`);
        if (c('overig') > .05 * d.r.length) p.push(`<p>Let op: ${N(c('overig'))} bekendmakingen hebben een titel zonder duidelijke stap. Die tellen hierboven niet mee.</p>`);
        if (s === 'redenen') p.push('<p>De reden zelf staat niet in de titel. Open het besluit via de link in de lijst; staat de reden er niet bij, dan staat hij in het dossier.</p>');
        else if (s === 'adres') p.push('<p>Het adres staat in elke bekendmaking. Open die via de link in de lijst. Een volledige lijst met adressen komt uit het zaaksysteem; kijk dan eerst of adressen van particulieren openbaar mogen.</p>');
        else if (s === 'buiten' && /reden|vermelding/i.test(v.s)) p.push('<p>De reden staat meestal niet in de bekendmaking. Haal die uit het zaaksysteem.</p>');
        else if (s === 'ingetrokken') p.push(/door de gemeente|gewijzigd/i.test(v.s) ? '<p>De titel zegt meestal niet wie introk: de aanvrager zijn aanvraag, of de gemeente een verleende vergunning. Dat verschil en de wijzigingen staan in het zaaksysteem.</p>' : '<p>De titel zegt niet altijd of het om een aanvraag gaat of om een verleende vergunning, en ook niet wie introk. Dat staat in het zaaksysteem.</p>');
        else if (s === 'aanvulling' && /moment|datum|data\b|wanneer/i.test(v.s)) p.push('<p>De lijst geeft de datum van de bekendmaking. Het precieze moment staat in het zaaksysteem.</p>');
        else if (s === 'overzicht') p.push(alleenBesluit(v.s) ? '<p>De datum is die van de bekendmaking. De datum van het besluit ligt vaak iets eerder en staat in het zaaksysteem.</p>' : '<p>De ontvangstdatum en de huidige status staan er niet in. Die komen uit het zaaksysteem.</p>');
        p.push(knop(`Download de lijst (${N(l.length)}, CSV)`));
      }
      if (d.deel) p.push(`<p>${E(gm)} heeft te veel bekendmakingen om allemaal op te halen. Hier staan alleen de nieuwste ${N(d.r.length)}.</p>`);
      else if (J[0] > d.gevraagd) p.push(`<p>${E(gm)} heeft te veel bekendmakingen om allemaal op te halen. De jaren vóór ${J[0]} ontbreken hier.</p>`);
      p.push(eerste ? `<p>Dit telt bekendmakingen, geen aanvragen. Eén aanvraag kan er meer hebben, en niet elke gemeente maakt elke stap bekend. Het officiële aantal staat in het zaaksysteem.</p><p class="k">In de download staan bewust geen adressen. Die vind je per bekendmaking via de link.</p>` : '<p class="k">Dit telt bekendmakingen, geen aanvragen.</p>');
      p.push(`<p class="k">Bron: ${bron}, rubriek omgevingsvergunning, opgehaald op ${dat(d.nu)}. Rectificaties en huisnummerbesluiten tellen niet mee. De stap is afgeleid uit de titel.</p>`);
    } else if (s === 'tarief') {
      const l = v.rg;
      p.push(v.bezig ? '<p class="k">Legesverordening zoeken bij overheid.nl…</p>' : l && l.length ? '<p>De tarieven staan in de legesverordening, meestal in de tarieventabel. Die is al openbaar:</p>' + l.slice(0, 3).map(x => `<p>${A(x.u, x.t)} <span class="k">sinds ${dat(x.d)}</span></p>`).join('') + `<p>Voor eerdere jaren gold een eerdere verordening. Zoek die op ${A('https://lokaleregelgeving.overheid.nl', 'lokaleregelgeving.overheid.nl')}.</p>` : `<p>De tarieven staan in de legesverordening. ${v.fout ? 'overheid.nl gaf geen antwoord.' : l ? 'Met het woord leges in de titel is ze niet gevonden.' : ''} Zoek ze op ${A('https://lokaleregelgeving.overheid.nl', 'lokaleregelgeving.overheid.nl')}.</p>`);
    } else if (s === 'leges') {
      if (v.bezig) return '<p>Bezig met ophalen bij het CBS…</p>';
      if (v.fout) return '<p>Het CBS gaf geen antwoord. Probeer het later nog eens, of haal het uit de financiële administratie.</p>';
      const J = d ? Object.keys(d).sort() : [], L = J[J.length - 1]; if (d && !J.length) return `<p>Het CBS heeft hierover geen cijfer voor ${E(gm)}. Haal het uit de financiële administratie.</p>`;
      if (!d) return '<p>Kies een gemeente en klik op Zoek het antwoord.</p>';
      p.push(`<p><strong>${geld(d[L])}</strong> ontving ${E(gm)} in ${L} aan leges en andere rechten voor wonen en bouwen.</p>`, `<table class="kl"><tbody><tr><td></td>${J.map(j => `<td>${j}</td>`).join('')}</tr><tr><td>Leges en andere rechten</td>${J.map(j => `<td>${geld(d[j])}</td>`).join('')}</tr></tbody></table>`, '<p>Dit zijn vooral leges voor omgevingsvergunningen, maar er kunnen andere leges bij zitten. Het precieze bedrag staat in de financiële administratie.</p>', '<p class="k">Bron: CBS, Iv3, jaarrekening, taakveld 8.3 Wonen en bouwen, categorie 3.7.</p>');
    } else if (s === 'legestel') p.push('<p>Geen antwoord in open bronnen. Haal het uit de financiële administratie of het zaaksysteem: daar staat per aanvraag welke leges zijn opgelegd en teruggegeven.</p>', '<p class="k">Teruggave komt vaak voor bij een ingetrokken of geweigerde aanvraag. De regels daarvoor staan in de legesverordening.</p>');
    else if (s === 'vertraging') p.push('<p>Geen antwoord in open bronnen. Kijk in het zaaksysteem of de reden wordt bijgehouden. Is er geen registratie, dan hoeft de gemeente die niet te maken; zeg dat dan.</p>');
    else if (s === 'lopend') p.push('<p>Geen antwoord in open bronnen. Haal het uit het zaaksysteem: alle zaken zonder einddatum.</p>', ZAAK, '<p class="k">Uit bekendmakingen is dit niet betrouwbaar af te leiden: een aanvraag en het besluit erop zijn daar niet aan elkaar gekoppeld.</p>');
    else if (s === 'ontvangst') p.push('<p>Geen antwoord in open cijfers. Haal de ontvangstdatum uit het zaaksysteem.</p>', '<p class="k">In het gegevensmodel: <code>zaak.datumstart</code></p>', '<p>Wat wel openbaar is: de datum waarop de aanvraag is bekendgemaakt. Die ligt meestal later. In sommige bekendmakingen staat ook de datum van ontvangst.</p>');
    else if (s === 'tussentijds') p.push('<p>Geen antwoord in open bronnen. Vraag na of het zaaksysteem bijhoudt dat een aanvraag is aangepast. Is dat niet zo, zeg dat dan; per dossier nakijken is veel werk.</p>');
    else if (s === 'motivering') p.push('<p>De motivering hoort in het besluit zelf. Een besluit is bekendgemaakt; de volledige tekst staat daar niet altijd bij en ligt dan in het dossier.</p>', '<p>Alle besluiten samen is veel. Vraag de verzoeker of hij een soort besluit of een paar adressen kan kiezen.</p>', '<p class="k">In een besluit staan soms namen en andere persoonsgegevens. Die moeten eerst worden weggelakt.</p>');
    else if (s === 'uitspraak') p.push(`<p>Vraag de beslissingen op bezwaar op bij juridische zaken. Uitspraken van de rechtbank en de Raad van State staan voor een deel op ${A('https://uitspraken.rechtspraak.nl', 'rechtspraak.nl')}, zonder namen van particulieren.</p>`, '<p class="k">Een beslissing op bezwaar gaat over één persoon of bedrijf. Leg die eerst voor aan de jurist.</p>');
    else if (s === 'doorloop') p.push('<p>Geen antwoord in open bronnen. Haal het uit het zaaksysteem: de tijd tussen ontvangst en besluit.</p>', ZAAK, `<p>Spreek eerst af of de dagen meetellen waarop de termijn stilstond.${/type|soort/i.test(v.s) ? ' Reken per type alleen met een redelijk aantal aanvragen; bij twee of drie zegt een gemiddelde niets.' : ''}</p>`);
    else if (s === 'over') p.push('<p>Geen antwoord in open bronnen. Haal het uit het zaaksysteem: vergelijk de datum van het besluit met de uiterste beslisdatum.</p>', ZAAK, '<p>Tel een verlengde of opgeschorte termijn mee, anders lijken te veel besluiten te laat.</p>');
    else if (s === 'voortgang') p.push('<p>Geen antwoord in open bronnen. Haal de statussen met hun datum uit het zaaksysteem.</p>', ZAAK, '<p>Vraag de verzoeker of een overzicht van de statussen genoeg is. Interne aantekeningen bij een zaak moeten eerst worden beoordeeld.</p>');
    else if (s === 'voorwaarden') p.push('<p>Geen antwoord in open bronnen. De voorschriften staan in elk besluit. Vraag na of het systeem bijhoudt dat ze er zijn.</p>', '<p>Een vergunning heeft vaak voorschriften. Vraag de verzoeker daarom of hij een bepaald soort voorwaarde bedoelt.</p>');
    else if (s === 'gewijzigd') p.push('<p>Geen antwoord in open bronnen. Haal het uit het zaaksysteem.</p>', ZAAK);
    else if (s === 'overtreding' || s === 'controle' || s === 'dwangsom') p.push(`<p>Geen antwoord in open cijfers. Haal het uit de registratie van toezicht en handhaving. ${VTH}</p>`, '<p class="k">In het gegevensmodel een VTH-zaak: <code>zaaktype.zaaktypeomschrijving; zaak.datumstart, .omschrijvingresultaat; vthzaak.bevoegdgezag, .uitvoerendeinstantie</code></p>', '<p>Een jaarverslag over vergunningen, toezicht en handhaving gaat vaak naar de raad. Kijk daar eerst; dat is al openbaar.</p>', raadl(v), s === 'controle' && /resulta/i.test(v.s) ? '<p>Vraag of aantallen per uitkomst genoeg zijn. Losse inspectierapporten gaan over een adres of bedrijf en moeten eerst worden beoordeeld.</p>' : '');
    else if (s === 'bezwaar') p.push('<p>Geen antwoord in open cijfers. Vraag het op bij juridische zaken of de bezwaarcommissie. Aantallen staan vaak in een jaarverslag aan de raad.</p>', raadl(v));
    else if (s === 'beroep') p.push(`<p>Geen antwoord in open cijfers. Vraag het op bij juridische zaken. Een deel van de uitspraken staat op ${A('https://uitspraken.rechtspraak.nl', 'rechtspraak.nl')}, maar niet alles, dus een telling daar is niet volledig.</p>`);
    else if (s === 'adviezen') p.push('<p>Geen antwoord in open bronnen. De adviezen zitten in het dossier van elke aanvraag.</p>', /extern|instantie|derden/i.test(v.s) ? '<p>Denk aan de omgevingsdienst, de veiligheidsregio, het waterschap en de commissie die over het uiterlijk van gebouwen adviseert. Een andere organisatie moet misschien eerst haar mening kunnen geven.</p>' : '<p>Voor persoonlijke beleidsopvattingen in interne adviezen gelden aparte regels; leg die voor aan de jurist.</p>', '<p>Alle aanvragen samen is veel. Vraag de verzoeker of hij een soort aanvraag of een paar adressen kan kiezen.</p>');
    else if (s === 'rapport') p.push('<p>Kijk eerst wat al naar de raad is gestuurd, ook van de rekenkamer; dat is al openbaar. De rest ligt bij de vakafdeling.</p>', raadl(v), /leges/i.test(v.s) ? '<p>Hoeveel van de kosten de leges dekken, moet in de begroting staan, in de paragraaf lokale heffingen. Die is openbaar.</p>' : '');
    else if (s === 'bijzonder') p.push('<p>Geen antwoord in open bronnen bekend. Vraag de vakafdeling of dit wordt bijgehouden. Is er geen registratie, dan hoeft de gemeente die niet te maken; zeg dat dan.</p>');
    else {
      const l = v.rg;
      p.push(v.bezig ? '<p class="k">Regels zoeken bij overheid.nl…</p>' : l && l.length ? '<p>Vastgestelde regels die hier misschien bij horen, al openbaar:</p>' + l.slice(0, 5).map(x => `<p>${A(x.u, x.t)} <span class="k">sinds ${dat(x.d)}</span></p>`).join('') : v.fout ? '<p class="k">overheid.nl gaf geen antwoord. Zoek de regels op lokaleregelgeving.overheid.nl.</p>' : l ? '<p class="k">Geen aparte beleidsregels over omgevingsvergunningen gevonden op overheid.nl.</p>' : '',
        `<p>De belangrijkste criteria staan in het omgevingsplan. Dat is openbaar, in het ${A('https://omgevingswet.overheid.nl/regels-op-de-kaart/', 'Omgevingsloket, Regels op de kaart')}.</p>`,
        '<p>Werkinstructies zijn meestal niet gepubliceerd. Vraag ze op bij de vakafdeling. Staat de werkwijze nergens op papier, dan hoeft de gemeente er geen stuk voor te maken; zeg dat dan.</p>');
    }
    return p.join('');
  }
  const REGEL = 'welstandsnota welstand welstandsbeleid omgevingsvergunning omgevingsvergunningen omgevingsplanactiviteit omgevingsplanactiviteiten buitenplanse kruimelgevallen kruimelgevallenbeleid afwijkingenbeleid dakkapellen erfafscheidingen';
  g.WOOG = { vind, over, route, stap, haal, antwoord, csv, keuze, telbaar, leges, TEL, REGEL, NM };
})(typeof window === 'undefined' ? globalThis : window);
