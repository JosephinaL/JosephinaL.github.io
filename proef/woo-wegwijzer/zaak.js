// Eén kaart per verzoek: waar het over gaat, waar je zoekt, waarop, en wat je eerst nakijkt. Uit woorden in de tekst, zonder AI.
// WOOQ.bouw(tekst, { onderwerp, periode, gemeente, gemeenten }) geeft { titel, zaak, items, ... }; zaak = true als het verzoek over één zaak gaat.
(function (g) {
  const uniek = l => [...new Set(l)], laag = s => s.toLowerCase();
  // regels die over de afhandeling gaan, niet over wat er wordt gevraagd
  const PROC = /binnen (de |uiterlijk )?.{0,30}(termijn|weken|dagen)\b|bij voorbaat|bij voorkeur|ontvang.{0,60}digitaal|\bdigita(al|le)\b.{0,60}(verstrek|toe te|ontvang|pdf|aan te)|ontvangstbevestiging|ontvangst .{0,60}bevestig|weiger(?!ing van (de|het|deze))|(openbaar|verstrekt?) (te )?(gemaakt |maken )?(kunnen|kan|mogen)\b|niet (openbaar|verstrekt|te verstrekken)|anonimis|versnipper|inventaris(lijst|atielijst)|contact (met mij |met ons )?(op|worden)|te (ruim|omvangrijk)|tegemoet|algemene voorwaarden|ik hoop|(mocht|indien) u\b|aanbestedingswet|mededinging|should you decide|ongecensureerd|redigeren|zwart|kamer van koop|derdengelden|uw reactie|spoedige|met spoed|in behandeling te nemen|ruim uit te leggen|recht op deze informatie|buiten beschouwing|geniet .{0,40}voorkeur|vragen over de reikwijdte|ben ik bereikbaar|(op )?korte termijn|ik hoor graag|dit is in overleg|in gebreke|ingebrekestelling|\bpag\. \d/i;
  const SLOTKOP = /^(termijn|contact(gegevens)?|vorm\b.*|verzoek om (vorm|volledigheid).*|(kosten|afhandeling|ondertekening|bijlagen?)|correspondentieadres|versnelde toezending|formeel bezwaar)\s*:?$/i;
  const UITLEG = /^(onder ["“‘']?[\p{L}\s]{3,25}["”’']? (versta|wordt|worden)|documentsoorten|(tijds)?periode\b|dit (betreft|verzoek ziet|woo-?verzoek ziet)|de(ze)? (gevraagde informatie ziet|gevraagde documenten hebben betrekking|categorie omvat)|indien (de )?(stukken|documenten|bepaalde)|volgens (het|de)|genoemd worden|reikwijdte|ter ondersteuning|daarnaast verwijs|betreffende de (navolgende|volgende) adressen|alleen met deze)/iu;
  const DOC = /document|stukken|dossier|besluit|vergunning|correspondentie|communicatie|e-?mail|memo|notitie|verslag|rapport|onderzoek|advie[sz]|overeenkomst|contract|melding|klacht|notulen|voorstel|plan\b|plannen|agenda|factu|tekening|analyse|afschrift|kopie|versies|gunning|opdracht|publicatie|aanvra|ontheffing|register|onderbouwing|studie|raming|raadsbrie|brieven|perslijn|variant|gegevens van/i;
  const VRAAG = /\?|verzoek|graag|ontvang|wens|informatie over|dossier|alle (documenten|gegevens)|mogelijk om|weten|wanneer|\btevens\b|openbaar te|eis ik|toe te zenden|afschrift|kopie|would like|please|openbaarmaking/i;
  const CIJFER = /^\W*(hoeveel|het aantal|aantal(len)?\b|de aantallen|het percentage|(de |het )?gemiddelde?|hoe (lang|vaak)|(een |het )?overzicht van (het aantal|de aantallen)|(de )?(jaarlijkse |totale )?(uitgaven|kosten|wachttijd))/i;

  function ontleed(tekst) {
    const M = g.WOOR.MARK, ruw = tekst.split('\n').map(x => x.trim()).filter(Boolean), einde = ruw.findIndex((x, i) => i > 0 && g.WOOR.SLOT.test(x)), r = (einde > 0 ? ruw.slice(0, einde) : ruw).map(x => g.WOOR.zonder(x)).filter(Boolean), num = r.some(x => /^\d{1,2}\. /.test(x)), items = [], intro = [], toel = [], proc = [];
    let it = null, st = 'intro', onder = 0;
    const ZIJ = /^(wat wij niet|onze tussenstand|toelichting|ter informatie|let op)\b.{0,60}:$/i;
    const kaal = x => x.replace(M, '').trim();
    for (const x of r) {
      const n = (num ? /^\d{1,2}\. / : /^(\d{1,2}|[a-z])\. /).test(x), p = !n && M.test(x), t = kaal(x);
      if (n || p && !num) {
        if (st === 'slot' && !n) { proc.push(t); continue; }
        if (st === 'toel' && !n) { toel.push(t); continue; }
        if (!t) continue; it = { t, subs: [], na: [] }; items.push(it); st = 'item'; onder = 0; continue;
      }
      if (p) { (st === 'item' && it ? it.subs : st === 'slot' ? proc : toel).push(t); onder = 1; continue; }
      if (SLOTKOP.test(t)) { st = 'slot'; it = null; proc.push(t); continue; }
      if (ZIJ.test(t)) { st = 'toel'; it = null; continue; }
      if (/^wat (wij|ik) vra(gen|ag)\s*:$/i.test(t)) { st = 'intro'; continue; }
      if (st === 'toel' && !items.length) { toel.push(t); continue; }
      if (st === 'intro') { (PROC.test(t) && !DOC.test(t) ? proc : intro).push(t); continue; }
      if (st === 'slot') { proc.push(t); continue; }
      if (PROC.test(t) && t.length > 25) { if (it && !it.subs.length && /^(correspondentie|contact|reactie|ontvangst|volledigheid|kosten|overig\w*)$/i.test(it.t)) { items.pop(); proc.push(it.t); } proc.push(t); if (items.length > 1 || onder) { st = /:$/.test(t) ? 'slot' : st; } if (onder) it = null, st = /:$/.test(t) ? 'slot' : 'toel'; continue; }
      if (st === 'item' && it && !onder) { it.na.push(t); continue; }
      toel.push(t); st = 'toel'; it = null;
    }
    // een kopje met alleen regels over de afhandeling is geen vraag
    let L = items.filter(i => { const alles = [i.t, ...i.na, ...i.subs].join(' '); const n2 = i.na.filter(y => UITLEG.test(y)); if (n2.length && (i.t.length >= 60 || i.subs.length)) { toel.push(...n2); i.na = i.na.filter(y => !n2.includes(y)); } if (UITLEG.test(i.t) && !(/^volgens/i.test(i.t) && /verzoek|\?/.test(alles)) || i.t.length < 60 && !i.subs.length && UITLEG.test(i.na[0] || '')) { toel.push([i.t, ...i.na].join(' ') + (i.subs.length ? ' ' + i.subs.join('; ') : '')); return false; } if (SLOTKOP.test(i.t) || i.t.length < 60 && !i.subs.length && i.na.every(y => PROC.test(y)) && i.na.length || i.t.length < 60 && PROC.test(i.t)) { proc.push(alles); return false; } return true; });
    // streepjes zonder dubbele punt erboven: de regel ervoor vraagt zelf ook iets
    if (L.length && !num && intro.length && !/:$/.test(intro[intro.length - 1]) && DOC.test(intro[intro.length - 1]) && intro[intro.length - 1].length < 260) L.unshift({ t: intro.pop(), subs: [], na: [] });
    // "daarnaast graag informatie over:" met een rijtje: de hoofdvraag staat erboven en telt ook mee
    if (L.length && !num && /\b(daarnaast|tevens|ook)\b.*:$/i.test(intro[intro.length - 1] || '')) { const h = intro.slice(0, -1).filter(x => VRAAG.test(x) && DOC.test(x) && !PROC.test(x)); h.forEach(x => intro.splice(intro.indexOf(x), 1)); L = [...h.map(t => ({ t, subs: [], na: [] })), ...L]; }
    let los = false;
    if (!L.length) {
      los = true; const z = [...intro, ...toel].join('\n').split(/\n|(?<=[a-z)”"’][.?!])\s+(?=[A-Z])/).map(s => s.trim()).filter(s => s.length > 12);
      intro.length = toel.length = 0;
      const kort = z.filter(s => !PROC.test(s) || DOC.test(s) && !/verzoek ik|ik verzoek|graag/i.test(s));
      let v = z.filter(s => VRAAG.test(s) && !PROC.test(s) && !UITLEG.test(s)); if (!v.length) v = z.filter(s => DOC.test(s)); if (!v.length) v = z.slice(0, 1);
      // de voorgeschiedenis ("in 2022 hebben wij ...") is geen vraag
      if (v.length > 1) { const w = v.filter(s => !/\b(hebben wij|heb ik|werd|werden|heeft geleid|plaatsgevonden|medegedeeld|is .{0,80}verstrekt)\b/i.test(s) || /verzoek (ik|wij)|(ik|wij) verzoek|graag|\?|openbaarmaking|wil ik|ik wil/i.test(s)); if (w.length) v = w; }
      if (v.length > 1) { const w = v.filter(s => !/^(namens|met dit verzoek|hierbij|op grond van)\b.*(verzoek in|beroep op)/i.test(s)); if (w.length) v = w; }
      const sterk = v.filter(s => /(graag|\bzou|verzoek ik|ik verzoek|wil ik|ik wil|wens\w*).{0,90}(ontvangen|verkrijgen|inzien|openbaar|toegezonden|kopie|afschrift|weten)/i.test(s)); if (sterk.length && sterk.length <= 2 && v.length > 2) v = sterk;
      if (v.length === 1 && v[0].length < 90 && /\b(dit|deze|die|dat) \p{L}+/iu.test(v[0]) && z.indexOf(v[0]) > 0) v = [z.slice(Math.max(0, z.indexOf(v[0]) - 2), z.indexOf(v[0]) + 1).join(' ')];
      if (kort.join(' ').length <= 420 && kort.length) v = [kort.join(' ')];
      L = v.map(t => ({ t, subs: [], na: [] })); if (v.length === 1 && v[0].includes(z[0])) z.length = 0; intro.push(...z.filter(s => !v.includes(s) && !PROC.test(s))); proc.push(...z.filter(s => !v.includes(s) && PROC.test(s)));
    }
    L.forEach(i => { i.t = i.t.replace(/\s*[;,]\s*$/, ''); const k = i.t.search(/\s(Het verzoek omvat|Dit verzoek (ziet|omvat))\b/); if (k > 40) { toel.push(i.t.slice(k + 1)); i.t = i.t.slice(0, k); } });
    return { items: L, intro, toel, proc, genest: L.some(i => i.subs.length), los };
  }

  // ---- waar het over gaat
  const MND = /^(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december|zaterdag|zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|april)$/i;
  const SUF = 'straat|weg|laan|plein|kade|dijk|singel|hof|pad|steeg|wal|gracht|markt|dreef|wetering|polder|gaarde|erf|plantsoen|plantage|haven|sloot|(?<!e|eu|ie|oe)ring|baan|poort|brug|boulevard|allee|akker|park|buurt|plaats';
  const VOOR = "(?:(?:Van|De|Den|Der|Het|Professor|Prof\\.|Dr\\.|Burgemeester|Sint|St\\.|Oude|Nieuwe|Laan|van|de|der|den|het)\\s+){0,3}";
  const ADR = new RegExp("(?<![\\p{L}\\d])(" + VOOR + "[A-Z][\\p{L}'’-]*(?:\\s[A-Z][\\p{L}'’-]+)?)\\s+(\\d{1,4}(?:\\s?[-–/]\\s?\\d{1,4}(?!\\d)|\\s(?:t\\/?m|tm|tot en met)\\s\\d{1,4})?(?:\\s?[a-zA-Z](?![\\p{L}]))?)(?![\\p{L}\\d.-]*\\d)", 'gu');
  const STR = new RegExp("(?<![\\p{L}\\d])((?:(?:Van|De|Den|Der|Het|Professor|Prof\\.|Dr\\.|Burgemeester|Sint|Oude|Nieuwe)\\s+){0,3}[A-Z][\\p{L}'’-]{2,}(?:" + SUF + "))(?![\\p{L}])", 'gu');
  const GEENSTRAAT = /^(retouradres|page|pagina|blz|blad|sbi|artikel|art|bijlage|paragraaf|postbus|nen|hr|versie|woo|wmo|wob|verzoek|periode|pagina|punt|vraag|dit|deze|de|het|een|op|van|bouwbesluit|parkeernormen|gebiedsvisie|visie|nota|programma|beleidsplan|in|per|sinds|vanaf|over|ecli|iso|wet|besluit|taakveld|bus|lijn|nummer|nr|aanbestedingswet|kwartaal|fase|optie|bouwdeel|veld)$/i;
  const NATEL = /^\s*(weken|dagen|jaar|jaren|maanden|meter|uur|documenten|personen|euro|procent|%|m2|km|juni|juli|januari|februari|maart|april|mei|augustus|september|oktober|november|december|kopie)/i;
  function adressen(t, geen) {
    const uit = [];
    for (const m of t.matchAll(ADR)) {
      let naam = m[1].replace(/^(van|de|het|der|den|aan)\s+(?=[A-Z])/, ''); const kern = naam.split(/\s+/).pop(), nr = m[2].replace(/\s?[-–]\s?/, '-').replace(/\s(tm|t\/?m|tot en met)\s/, ' t/m '), na = t.slice(m.index + m[0].length, m.index + m[0].length + 14), voor = t.slice(Math.max(0, m.index - 22), m.index);
      if (/^(19|20)\d\d/.test(nr) || naam.split(/\s+/).some(w => GEENSTRAAT.test(w) && !/^(van|de|het|der|den)$/i.test(w)) || MND.test(kern) || geen(kern) || NATEL.test(na)) continue;
      const suf = new RegExp('(' + SUF + ')$', 'i').test(kern); if (!suf && !/\b(aan|aan de|aan het|op|pand|locatie|gelegen|te|m\.b\.t\.|adres|van|rijksmonument|monument|perceel|woning|voor|bij)\s*$/i.test(voor) && !/^\s*$/.test(t.slice(t.lastIndexOf('\n', m.index) + 1, m.index))) continue;
      uit.push({ a: naam.trim() + ' ' + nr.trim(), s: naam.trim(), i: m.index });
    }
    return uit;
  }
  const straten = (t, geen) => [...t.matchAll(STR)].map(m => m[1].replace(/^(De|Het|Van)\s+(?=\p{Lu}\p{L}+$)/u, x => /^Van/.test(x) ? x : '')).filter(s => !geen(s) && !/^(Gebieds|Omgevings|Bestemmings|Voort|Onder|Over|Uit|Door|Wijk|Buurt)/.test(s) && s.length > 6);
  const INST = /^(COA|RCE|ODH|VNG|RIVM|GGD|UWV|CBS|Rijk|Politie|Brandweer|Provincie|Omgevingsdienst|Veiligheidsregio|Ministerie|Waterschap|Hoogheemraadschap|Kadaster|Nationaal|MRDH|Raad|Rijksdienst|RvS)\b/i;
  const NIET = /^(wet|open|overheid|woo[-\w]*|onderdeel|retouradres|page|pagina|wob|geachte?|college|gemeente\w*|gemeenteraad|b en w|burgemeester|wethouders?|ik|u|uw|mijn|wij|graag|indien|bijlage|onderwerp|betreft|periode|artikel|besluit|awb|avg|pdf|excel|the|in|on|therefore|if|should|heer|mevrouw|raad|state|whatsapp|sms|teams|alle|dit|deze|het|de|een|op|met|namens|besluiten|documenten|informatie|eventuele|correspondentie|interne|externe|communicatie|verslagen|adviezen|dhr|mw|b\.?v|n\.?v|kvk|concept|rapport|bouwbesluit|nen\S*|apv|wmo|bag|ce-markering|dop|relatie|landelijke|tevens|ook|daarnaast|hierbij|verzoek\w*|volgens|staat|zo|voor|over|van|en|of|omgevingswet|participatiewet|jeugdwet|huisvestingswet)$/i;
  function namen(t, geen) {
    const uit = [], zet = (n, w) => { n = n.replace(/\s+(en|van|de|het|B\.?V|N\.?V|te|is|in)\.?$/i, '').replace(/[.,;:]$/, '').trim(); const d = n.split(/\s+/); while (d.length > 2 && d[1] === 'en' && (geen(d[0]) || NIET.test(d[0]))) { d.splice(0, 2); n = d.join(' '); } if (n.length < 4 || d.length > 6 || geen(n) || d.every(x => NIET.test(x) || geen(x) || MND.test(x)) || NIET.test(d[0]) && d.length < 3 || /^[A-Z]{2,4}-[a-z]/.test(n) || d.length === 1 && new RegExp('(?<![\\p{L}-])' + laag(n) + '(?![\\p{L}])', 'u').test(t.replace(/@\S+/g, '')) || d.length === 1 && ALG.test(n)) return; const x = uit.find(y => laag(y.n) === laag(n)); x ? x.w += w : uit.push({ n, w }); };
    for (const m of t.matchAll(/[“„‘]([A-Z][^”’\n]{3,55})[”’]|(?<=\s)'([A-Z][^'\n]{3,55})'|"([A-Z][^"\n]{3,55})"/gu)) { const n = m[1] || m[2] || m[3]; if (!/[.;?]/.test(n) && !/\//.test(n)) zet(n, 3); }
    for (const m of t.matchAll(/\b(?:[Rr]estaurant|[Cc]af[ée]|[Bb]edrijf|[Ss]tichting|[Vv]ereniging|[Pp]roject|[Oo]ntwikkelaar|[Cc]omplex|[Hh]otel|[Ss]chool|[Aa]annemersbedrijf|PV|VvE|[Gg]ebied|[Ss]portpark|[Ss]portcluster|[Zz]wembad|[Ff]estival|[Cc]li[ëe]nte?|[Ee]xploitant|[Ee]igenaar|[Pp]ark|[Bb]uurthuis|[Mm]useum|[Ll]ocatie|[Pp]older|[Ww]arm[t]enet|[Ww]indpark|[Tt]heater|[Cc]entrum|kapvergunning)\s+((?:[a-z]{2,3}\s)?[A-Z][\p{L}&'’-]*(?: +(?:de|en|van|het|[A-Z][\p{L}&'’-]*)){0,4})/gu)) zet(/^(Centrum|centrum)/.test(m[0]) ? m[0] : /^(PV|VvE|[Ss]portcluster|[Zz]wembad)/.test(m[0]) ? m[0] : m[1].replace(/^(de|het|van)\s/, ''), 2.5);
    for (const m of t.matchAll(/((?:[A-Z][\p{L}&'’-]+ +){1,4})(?:B\.?V|N\.?V)\b/gu)) zet(m[1].trim(), 3);
    for (const m of t.matchAll(/(?<=[\p{Ll},)] |,)([A-Z][\p{L}'’-]+(?: +(?:en|van|de) +[A-Z][\p{L}'’-]+| +[A-Z][\p{L}'’-]+){0,3})/gu)) if (!/\bnamens\s$/i.test(t.slice(Math.max(0, m.index - 9), m.index))) zet(m[1], 1);
    return uit.filter(x => x.w >= 2).filter((x, i, l) => !l.some((y, j) => j !== i && (laag(y.n).includes(laag(x.n)) && y.n.length > x.n.length && y.w >= .5 * x.w))).sort((a, b) => b.w - a.w);
  }
  const nummers = t => uniek([
    ...[...t.matchAll(/\b([A-Z]{1,5})[-_ ]?(20\d\d)[-_ ](\d{3,8})\b/g)].map(m => `${m[1]}${m[2]}-${m[3]}`),
    ...[...t.matchAll(/(?:zaak|dossier|correspondentie|aanvraag|vergunning)s?[- ]?(?:nummer|nr\.?|kenmerk)\s*:?\s*([A-Z]{0,5}\s?\d[\d-]{4,})(?!\w)/gi)].map(m => m[1].trim()),
    ...[...t.matchAll(/kenmerk\s*:?\s*(?:van deze brief is\s*)?([A-Z]{1,5}[\d-]{4,12})\b/g)].map(m => m[1])
  ].map(x => x.replace(/^([A-Z])\s/, '$1')).filter(x => !/^(NL|HR|ECLI|WOO)/i.test(x)));
  const kadaster = t => uniek([...t.matchAll(/kadastraal nummer\D{0,20}?([A-Z]{1,2}\s?\d{2,5})\b/gi)].map(m => 'perceel ' + m[1]).concat([...t.matchAll(/monumentn(?:umme)?r\.?\s*(\d{3,7})/gi)].map(m => 'monumentnummer ' + m[1])));

  const ALG = new RegExp('^(' + ['openbaar\\w*', 'overheid\\w*', 'document\\w*', '\\w*documenten', 'informatie\\w*', '\\w*correspondentie\\w*', 'communicatie\\w*', 'gemeente\\w*', '\\w*verzoek\\w*', 'betrekking', 'hebbend\\w*', 'verstrek\\w*', '\\w*besluitvorming', '\\w*besluit(en)?', 'waaronder', 'beperkt', 'uitsluitend', 'inclusief', 'eventuele?', 'gevraagde?', 'volgende', 'periode', 'intern\\w*', 'extern\\w*', 'medewerkers?', 'ambtenaren', 'collegeleden', 'adviseurs?', '\\w*adviezen', 'advies', '\\w*rapport\\w*', 'notities', '\\w*notities', 'verslagen', '\\w*verslag(en)?', 'beoordeling\\w*', 'besproken', 'opgesteld\\w*', 'uitvoering', 'voorbereiding', 'afhandeling', 'behandeling', 'definitieve', 'conceptversies', 'relevante?', 'onderliggende?', 'volledige?', 'betreffende?', 'bijlagen?', 'digitale?', 'gelegen', 'plaatsing', 'aanleiding', 'gebruik\\w*', 'verwijzing', 'afschrift', 'onderzoek\\w*', '\\w*onderzoeken', 'overleg\\w*', '\\w*overleg\\w*', 'vergaderingen', 'ontvangen', 'verlenen', 'specifiek\\w*', 'mogelijke?', 'bestaande', 'inmiddels', 'januari|februari|september|oktober|november|december|augustus', 'afspraken', 'betrokken\\w*', 'belanghebbende\\w*', 'bestuurlijke?\\w*', 'juridische?', 'ambtelijke?', 'ruimtelijke?', 'planning', 'personen', 'ontwikkeling', 'organisaties?', 'partijen', 'gemaakt\\w*', 'afwegingen', 'onderbouwing', 'inwoners', 'omwonenden', 'publicatie\\w*', 'aanwezig\\w*', 'aanwezige', 'gemeentelijke?', 'totstandkoming', 'toelichting', 'bijzonder', 'verstrekking', 'inhoud', 'uitgangspunten', 'afgelopen', 'hiermee', 'hierbij', 'hieronder', 'verstaan', 'verzoekster', 'rechtstreeks', 'concreet', 'belangrijk\\w*', 'naar', 'graag', 'nummer', 'tijdelijke?', 'huidige', 'afzonderlijk', 'kopieën', 'aangezien', 'betekent', 'overwegingen', 'argumenten', 'voornemen', 'voorgenomen', 'verkregen', 'publiekrechtelijke', 'rechtshandelingen', 'reikwijdte', 'toegestane', 'toestemmingen', 'bestuursorgaan', 'telefoonnotities', 'gespreksnotities', 'memo\\S*', 'e-mails?', 'whatsapp\\S*', 'aanvragen', 'meldingen', 'maximaal', 'worden', 'aanwijzing', 'gezamenlijk', 'initiatief', 'recente?', 'betreft', 'geplaatste?', 'opdracht\\w*', 'verklaring', 'ondernemingen', 'bovengenoemde?', 'looptijd', 'strekking', 'vastgesteld\\w*', 'toepassing', 'haalbaarheid', 'locatiekeuze', 'nadrukkelijk', 'vorderingen?', 'gebeurtenis', 'following', 'information', 'residents', 'building', 'regarding', 'therefore', 'available', 'provide', 'authorities', 'assessment', 'standards', 'possible', 'violations', 'particular', 'implementations', 'disclosed', 'incident', 'opleidingsniveau', 'leeftijd', 'samengesteld', 'contact', 'openstaande', 'beschikbaar\\w*', 'verslagen', 'collega\\S*', 'dezelfde', 'daarvan', 'waarbij', 'gebracht', 'oorspronkelijke?', 'aandacht', 'invoering', 'instelling', 'vaststelling', 'beleidsvorming', 'maatregelen', 'evaluaties', 'jaarlijkse', 'aanvullende', 'afwijkingen', 'wijzigingen', 'samenvoeging', 'administratieve', 'tijdsbestek', 'verschillende', 'beschikt', 'genoemde?', 'genoemd', 'dagtekening', 'vestigen', 'gevestigd\\w*', 'dezelve', 'realiseren', 'opgenomen', 'zojuist', 'realisatie', 'verschuilen', 'openheid', 'soepeler', 'verlopen', 'regelen', 'regelmatige', 'anonimiteit', 'uiteindelijk(e)?', 'woo-verzoek', 'beschrijving', 'bijgaand', 'nauwkeurig', 'weergeven', 'gegunde?', 'specifie', 'geldende', 'bevatten', 'e-mailcorrespondentie', 'briefverkeer', 'app-berichten', 'berichtuitwisseling', 'presenteren', 'knelpunten', 'actualisatie', 'toelichten', 'aanwijzen', 'verdere', 'historische', 'deelonderwerpen', 'onderwerp', 'omschrijf', 'bericht(en)?', 'artikel', 'onderdeel', 'georganiseerd', 'toekomstige?', 'daaronder', 'gelieerde?', 'antwoorden', 'herleidbare', 'persoonsnamen', 'leidinggevenden', 'persoonsgegevens', 'positie', 'werkzaamheden', 'samenwerking', 'resterende', 'afleggen', 'uitstellen', 'vertegenwoordigers', 'subsidiair', 'aangesteld', 'bestuurders', 'richtlijnen', 'leveren', 'geïnformeerd', 'verwerking', 'aangepaste?', 'zaaknaam', 'vestigingsadres', 'postcode', 'peildatum', 'specifieke', 'groeperingen', 'protestvormen', 'boomlocatie', 'voorzijde', 'verschillende', 'stukken', 'brieven', 'leveranciers?', 'exploitant', 'mailwisseling', 'sluiting', 'afweging', 'digitaal', 'hoeveel', 'vergunning', 'verlenging', 'jaren', 'bekend', 'openbare', 'opvolging', 'terugkoppelingen', 'voorkomen', 'genomen', 'aangetoond', 'relatie', 'vordering', 'wethouders?', 'burgemeester', 'waarover', 'secretaris', 'voorheen', 'kadastraal', 'verzocht', 'dossier', 'verband', 'paragraaf', 'conform', 'bedraagt', 'variant', 'omtrent', 'plannen', 'schriftelijke', 'registraties', 'meldsystemen', 'nationaal', 'zuid-holland', 'noord-holland', 'wanneer', 'tekening', 'beschouwing', 'bewoners?', 'beschikking', 'aanbestedende', 'omgevingsdienst', 'financierings', 'inspecties', 'uitdraai', 'cli[eë]nten', 'colleges?', '\\S*-communicatie', 'bereikbaarheid', 'parkeren', 'ontwerp', 'stelling', 'effecten', 'gegadigde', 'voorzien', 'vastgelegd', 'ontvang', 'formeel', 'bestuur', 'zaaknummer', 'beslissing', 'viermaal', 'opstellen', 'gesloten', 'restaurant', 'eigenaar', 'eigenaren', 'binnengekomen', 'uitzending', 'complex', 'waaruit', 'bestemmingsplan', 'omgevingsplan', 'vervolg', 'bezwaar', 'afdeling', 'bepaalde', 'project', 'projecten', 'ontwikkelaar', '\\w*overeenkomst(en)?', 'goedkeuring', 'stichting', 'financiering', 'betrekkelijk', 'gegevens', 'locatie', 'veiligheid', 'verkeer', 'ingediende', 'stedenbouwkundige', 'exploitatie', 'doelgroep\\w*', 'middelbare', 'vergunningen', 'haaglanden', 'samenhangen\\w*', 'plangebied', 'handhaving', 'naleven', 'toezicht', 'monumentnr', 'diverse', 'relevant', 'voornoemde', 'brief', 'daarnaast', 'waarvoor', 'waarschijnlijk', 'hoewel', 'onderling', 'aangrenzende', 'rondom', 'nabij', 'grens', 'aspecten', 'alternatieve', 'inzicht', 'inrichting', 'behoeve', 'onbebouwde', 'anders', 'uitgifte', 'eerdere', 'functies', 'groot\\w*', 'bevestigd', 'kenbaar', 'bouwwerk', 'opleggen', 'verdwijn\\w*', 'constater\\w*', 'technische', 'systemen', 'resultaten', 'aandeel', 'http\\S*', 'bijbehorende', 'capaciteit', 'situatie'].join('|') + ')$', 'i');
  function kern(delen, namenLijst) {
    const tel = {}, nl = laag(namenLijst.join(' '));
    for (const [t, w] of delen) for (const x of uniek((t.match(/[\p{L}][\p{L}-]{6,}/gu) || []).map(y => laag(y).replace(/^-|-$/g, '')))) if (!ALG.test(x) && !nl.includes(x) && !MND.test(x)) tel[x] = (tel[x] || 0) + w;
    // enkelvoud en meervoud samen, onder het kortste woord
    const w = Object.keys(tel).sort((a, b) => a.length - b.length), uit = [];
    for (const x of w) { const y = uit.find(o => x.startsWith(o.w) && x.length - o.w.length <= 3 && o.w.length >= 6); y ? y.n += tel[x] : uit.push({ w: x, n: tel[x] }); }
    return uit.map(o => ({ ...o, s: o.n * (o.w.length >= 10 ? 1.4 : o.w.length >= 8 ? 1.1 : .8) })).filter(o => o.n >= 2).sort((a, b) => b.s - a.s).slice(0, 6).map(o => o.w);
  }

  const NU = () => new Date().getFullYear();
  function periode(t, veld) {
    const J = s => (s.match(/(19|20)\d\d/g) || []).map(Number).filter(y => y >= 1900 && y <= NU() + 1);
    const D = "(?:de jaren )?(?:(?:\\d{1,2}[- ])?(?:\\d{1,2}|[a-z]{3,9})[- ]\\s?)?(?:19|20)\\d\\d", re = [
      new RegExp(`(?:periode|tijdvak)[^.;\\n]{0,45}?(?:vanaf |van |tussen |over )?(${D})\\s*(?:t\\/?m|tot(?: en met)?|en|[-–])\\s*(?:de (?:datum|dagtekening)[^.;,)]{0,25}|heden|nu|${D})`, 'i'),
      new RegExp(`\\b(?:van|vanaf|tussen|over|sinds)\\s(${D})\\s*(?:t\\/?m|tot(?: en met)?|en|[-–])\\s*(?:de (?:datum|dagtekening)[^.;,)]{0,25}|heden|nu|${D})`, 'i'),
      new RegExp(`\\b(?:vanaf|sinds)\\s(${D})(?:\\s*tot heden)?`, 'i'), /\b(?:over|voor het jaar|in|jaar)\s((?:19|20)\d\d)\b(?!-)/i];
    const alle = re.map(r => t.match(new RegExp(r.source, 'gi')) || []);
    const terug = t.match(/(?:afgelopen|laatste|voorbije)\s+(\d{1,2}|een|één|twee|drie|vier|vijf|zes|tien)\s+jaar/i); if (terug) { const n = +terug[1] || { een: 1, 'één': 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, tien: 10 }[laag(terug[1])]; return { van: NU() - n, tot: NU(), heden: true, tekst: `${NU() - n} tot en met nu`, veld: false }; }
    const jv = J(veld || ''), best = alle[0].concat(alle[1])[0] || (jv.length ? '' : alle[2][0]) || '', jt = J(best), j1 = alle[3].flatMap(J);
    const jr = jt.length ? jt : jv.length ? jv : j1.slice(0, 1); if (!jr.length) return /op de datum van (deze brief|dit verzoek)|meest recente|\b(geldende|huidige) (\p{L}+ ?){0,2}(vergunningen|wagenpark|lijst|overzicht|stand)/iu.test(t) ? { van: NU(), tot: NU(), heden: true, tekst: 'de stand van nu', veld: false } : null;
    const heden = /heden|\bnu\b|datum|dagtekening/i.test(best) || !!best && jt.length === 1 && /vanaf|sinds/i.test(best);
    const van = Math.min(...jr), tot = heden ? NU() : Math.max(...jr);
    return { van, tot, heden, tekst: van === tot && !heden ? String(van) : `${van} tot en met ${heden ? 'nu' : tot}`, veld: !jt.length && jv.length > 0 };
  }

  // ---- waar je zoekt: [soort systeem, wie je vraagt, waaraan je het ziet]
  const ALLES = /alle\s+((bij|relevante|beschikbare|gevraagde|interne|onderliggende|overige|externe|en)\s+)*[\p{L}\s()/-]{0,30}?(documenten|informatie|communicatie|correspondentie|gegevens|stukken)|volledig dossier/iu;
  const SYS = [
    ['verg', 'het systeem voor vergunningen, toezicht en handhaving', 'vergunningen, toezicht en handhaving', /(?<!be)vergunning|bouwwerk|bouwplan|bouwbesluit|bouwhoogte|handhav|bestemmingsplan|omgevingsplan|brandrapport|brandveilig|\bbrand\b|horeca|sloop|akoesti|geluid|hernummer|huisnummer|inspectie|afscheider|kamerverhuur|gebruiksmelding|kantoorunits|constructie/i],
    ['proj', 'het projectdossier en de gedeelde projectmappen', 'de projectleider', /project|herinricht|gebiedsontwikkeling|landschapsontwerp|stedenbouw|locatiekeuze|inpassing|nieuwbouw|herontwikkel|ontwikkelaar|planproces|bouwhoogte|schaduwstudie|opvanglocatie|initiatief|verkenning|gebiedsvisie/i],
    ['ink', 'het inkoopdossier en het register van contracten', 'inkoop', /aanbested|\bgunning|offerte|opdrachtverlening|raamovereenkomst|opdrachtbon|leverancier|adviesbureau/i],
    ['vast', 'de dossiers van gebouwen en grond', 'vastgoed en grondzaken', /huurovereenkomst|\bpacht|grond(uitgifte|posities|\(ver)|erfpacht|koopovereenkomst|anterieure|eigendom van (de|het) (grond|pand|perceel|gebouw)|eigendomsrecht|kadastraal|verhuur|gronduitgifte/i],
    ['bag', 'de registratie van adressen en gebouwen (BAG)', 'het BAG-beheer', /huisnummer|hernummer|\bBAG\b/i],
    ['fin', 'de financiële administratie', 'de financieel adviseur', /factu|betaalstuk|terugbetaling|subsidie|kostenonderbouwing|kosten voor|ramingstabel|raming|financi[eë]|kostenverhaal|coronasteun/i],
    ['meld', 'het systeem voor meldingen van inwoners', 'beheer openbare ruimte', /meldingen? (van|via|over|die)|overlast|(ingediende|deze) meldingen/i],
    ['beh', 'het beheersysteem voor de openbare ruimte', 'beheer openbare ruimte', /speeltui|speeltoestel|\bbomen|\bboom\b|boomveiligheid|herplant|\bkap(pen|vergunning)|riool|riolering|bestrating|lantaarn|straatverlichting|slagb|verkeersbord|afscheider/i],
    ['pers', 'de personeels- en inhuuradministratie', 'personeelszaken', /leeftijd|personeel|salaris|\binhu(ur|re)|functieschaal/i],
    ['reg', 'het register zelf', 'de beheerder van het register', /\b[A-Z]{2,}[- ]?register\b|kopie [^.]{0,20}register/],
    ['klacht', 'de registratie van klachten', 'de klachtencoördinator', /klacht/i],
    ['raad', 'college- en raadsstukken (een deel is al openbaar)', 'het bestuurssecretariaat en de griffie', /raadsvoorstel|collegevoorstel|raadsbesluit|collegebesluit|raadsinformatie|gemeenteraad|college- en|bestuurlijke? (besluit|opdracht|afweging)|verkeersbesluit|voorstellen aan|besluitenlijst|collegeleden/i],
    ['zaak', 'het zaaksysteem', '', /besluit|vergunning|bezwaar|klacht|aanvra|subsidie|beschikking|brie(f|ven)|correspondentie|zaaknummer|melding|huisnummer|overeenkomst/i],
    ['doc', 'het systeem voor documentbeheer en de gedeelde mappen', '', /rapport|onderzoek|notitie|memo|verslag|ontwerp|plan\b|plannen|studie|advie|overeenkomst|onderbouw|analyse|tekening|raming/i],
    ['mail', 'de mailboxen van de betrokken medewerkers', '', /e-?mail|correspondentie|communicatie|contact met|memo|notitie|gespreks|verklaring|onderbouw/i],
    ['chat', 'zakelijke chatberichten, ook op telefoons', '', /whats-?app|\bsms|\bapp-|\bapps?\b|chat|berichtendienst|berichtenapp/i],
    ['arch', 'het archief: digitaal, op papier en bij een externe bewaarplaats', 'informatiebeheer', /archief|rechtsvoorganger|monument|oorspronkelijke vergunning/i]
  ];
  const WIE = [['verkeer en parkeren', /verkeer|parkeer|parkeren|naheffing|slagb|logistiek|zero-emissie/i], ['openbare orde en veiligheid', /\bbrand|vuurwerk|openbare orde|evenement|veiligheidsregio|terras/i], ['evenementen en horeca', /horeca|restaurant|café|evenement|terras/i], ['sport en samenleving', /sport|welzijn|buurthuis|opvang|vereniging/i], ['de toezichthouder Wmo', /rechtmatigheidsonderzoek|toezichthouder.*wmo|wmo.*toezichthouder/i], ['monumenten en archeologie', /monument|restauratie/i], ['beheer openbare ruimte', /riool|riolering|\bboom|bomen|\bkap(pen|vergunning)|groen\b|afscheider|bestrating|speelplaats/i], ['communicatie', /perslijn|communicatieplan|journalist/i], ['juridische zaken', /bezwaar|zienswijze|dwangsom|juridische advie|beroep/i], ['ruimte en economie', /winkel|bedrijventerrein|ondernemer|stedenbouw|flexwoning|bouwhoogte/i], ['wonen', /woonruimte|flexwoning|kamerverhuur|huisvesting/i]];
  function waar(t, per, basis) {
    const alles = ALLES.test(t), k = SYS.filter(([id, , , re]) => re.test(t) || basis && ['mail', 'doc', 'zaak', 'chat'].includes(id) || alles && ['mail', 'doc', 'zaak'].includes(id) || id === 'arch' && per && per.van <= NU() - 10);
    // vaakst genoemd eerst; een oud verzoek begint bij het archief
    const n = ([id, , , re]) => (t.match(new RegExp(re.source, 'gi')) || []).length + (alles && ['mail', 'doc'].includes(id) ? 3 : 0) + (id === 'arch' && per && per.van <= NU() - 20 ? 50 : 0);
    return k.map(x => [x, n(x)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }

  // ---- zoekstappen: in woorden, zonder tekens of knoppen van één systeem
  const SOORT = [['vergunning', /(?<!be)vergunning/gi], ['toezicht en handhaving', /handhav|inspectie|dwangsom/gi], ['bezwaar', /bezwaar/gi], ['subsidie', /subsidie/gi], ['klacht', /klacht/gi], ['melding', /\bmelding/gi], ['inkoop', /aanbested|gunning|offerte|raamovereenkomst/gi], ['evenement', /evenement|festival/gi], ['verkeersbesluit', /verkeersbesluit/gi], ['bestemmingsplan of omgevingsplan', /bestemmingsplan|omgevingsplan/gi]];
  function stappen(z, t) {
    const l = z.woorden, w1 = l[0]; if (!w1) return null;
    const over = (a, b) => laag(a).includes(laag(b)) || laag(b).includes(laag(a)), straat = x => x.replace(/\s\d.*$/, ''), isPlek = x => z.plekken.includes(x) || /\s\d/.test(x), isNr = x => z.nummers.includes(x);
    const rest = l.slice(1).filter(x => !over(x, w1) && !over(straat(x), straat(w1)));
    // erbij: een woord dat iets anders zegt dan het eerste, dus geen tweede adres of nummer
    const bij = rest.find(x => z.kern.includes(x)) || rest.find(x => !isPlek(x) && !isNr(x) && !z.kad.includes(x)) || '';
    // ruimer: eerst zonder huisnummer, dan een ander aanknopingspunt
    const ruim = isPlek(w1) && /\s\d/.test(w1) && !/^(veld|kavel|deelgebied|bouwveld|bouwblok|perceel|sectie)\s/.test(w1) ? [straat(w1)] : [];
    for (const x of [...l.slice(1).filter(x => x.replace(/-/g, '') === w1.replace(/-/g, '')), ...rest.filter(x => !isNr(x) && !z.kern.includes(x)), ...rest.filter(isNr), ...rest.filter(x => z.kern.includes(x)).slice(0, 2)]) if (x && x !== bij && ruim.length < 2 && !ruim.some(y => over(x, y))) ruim.push(x);
    const soort = SOORT.map(([n, re]) => [n, (t.match(re) || []).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).filter((x, i, a) => i < 2 && x[1] >= a[0][1] / 2).map(x => x[0]);
    return { eerst: w1, bij, ruim, periode: z.per && z.per.tekst !== 'de stand van nu' ? z.per.tekst : '', soort };
  }

  function signalen(t, z, o) {
    const s = [], zet = (kop, tekst, zwaar) => s.push({ kop, tekst, zwaar: !!zwaar });
    if (o.zwak && !o.eigen) zet('Dit lijkt een uitdraai van een webformulier', 'Vragen en antwoorden lopen daarin door elkaar. Plak alleen het verzoek zelf, dan klopt de kaart beter. Of vul zelf in waar het over gaat.', 1);
    if (o.bijlage) zet('Er is een bijlage', 'De tekst verwijst ernaar. Staat het verzoek daarin, plak dan die tekst.', 1);
    if (!/wet open|\bwoo\b|openbaarmaking/i.test(t) && /\b(ik|mijn|mij)\b/i.test(t) && /\b(vordering|debiteur|uitkering|aanslag|schuld|toeslag|beschikking meer|mijn dossier|mijn gegevens)/i.test(t) && !/alle documenten|openbaarmaking|naheffingsaanslag vastgesteld/i.test(t)) zet('Waarschijnlijk geen Woo-verzoek', 'De vrager wil iets weten over de eigen zaak. De Woo maakt openbaar voor iedereen. Laat de vakafdeling antwoorden, of behandel het als verzoek om inzage in de eigen gegevens (AVG).', 1);
    if (/\b(namen?|leeftijd|opleiding\w*|salaris\w*|telefoonnummers?)\b[^.]{0,90}\b(medewerkers?|ambtenaren|mensen|personeel|adviseurs|vrijwilligers)\b/i.test(t) && /leeftijd|opleiding|salaris|volledige namen|telefoonnummer/i.test(t)) zet('Vraagt om persoonsgegevens van medewerkers', 'Leg dit eerst voor aan de jurist. De Woo beschermt de persoonlijke levenssfeer (artikel 5.1, tweede lid, onder e).', 1);
    if (/\b(kopie|uitdraai|afschrift|inzage)\b[^.]{0,40}\bregister\b|\b[A-Z]{3,}[- ]?register\b/.test(t)) zet('Vraagt om gegevens uit een register', 'Kijk eerst of het om documenten gaat, wie het register beheert en of er vertrouwelijke bedrijfsgegevens in staan (artikel 5.1, eerste lid, onder c).', 1);
    if (/ingebreke|in gebreke|dwangsom art|viermaal|herhaald verzocht/i.test(t)) zet('Er zit een ingebrekestelling in', 'Daar loopt een eigen termijn voor. Stuur dat deel vandaag nog naar juridische zaken.', 1);
    if (/(formeel|hierbij|opnieuw)[^.]{0,30}bezwaar|maak ik bezwaar|verzoek (ik|om) (u )?(om )?(te )?(handhaven|handhaving|handhavend)|handhavingsverzoek in\b/i.test(t)) zet('Er zit ook een bezwaar of handhavingsverzoek in', 'Splits het af. Het heeft een eigen procedure en een eigen termijn.', 1);
    const orgs = uniek([['de politie', /\bpolitie\b/i], ['de brandweer of veiligheidsregio', /brandweer|brandrapport|veiligheidsregio/i], ['de omgevingsdienst', /omgevingsdienst|\bODH\b/i], ['de provincie', /\bprovincie\b/i], ['het COA', /\bCOA\b/], ['een ministerie', /ministerie|\bhet Rijk\b/i], ['de Rijksdienst voor het Cultureel Erfgoed', /\bRCE\b|cultureel erfgoed/i]].filter(([, re]) => re.test(t)).map(x => x[0]));
    if (orgs.length) zet('Een deel kan bij een andere organisatie liggen', `Genoemd: ${orgs.join(', ')}. Geef wat de gemeente zelf heeft. Ligt een stuk alleen daar en is het een bestuursorgaan, stuur dat deel dan door en meld dat aan de verzoeker (artikel 4.2).`);
    if (z.per && z.per.van <= NU() - 7) zet('Oude stukken kunnen vernietigd zijn', `Het verzoek gaat terug tot ${z.per.van}. Kijk welke bewaartermijn geldt en zoek ook in de vernietigingslijsten. Staat een gevraagd stuk op de lijst voor vernietiging, houd het dan tegen.`);
    if (o.zwak && !z.kern.length && !z.namen.length && !z.plekken.length) { /* de melding over het formulier zegt al genoeg */ }
    else if (z.plekken.length > 4 && /niet (uitsluitend|beperkt|daartoe)|niet-limitatief|onder meer/i.test(t) || !z.plekken.length && !z.namen.length && !z.nummers.length && !z.per && !z.kern.length) zet('Misschien te algemeen', 'Bel de verzoeker en vraag om welk stuk, welke gebeurtenis of welke plek het vooral gaat. Vraag je schriftelijk om precisering, doe dat dan binnen twee weken en help erbij (artikel 4.1, vijfde lid).');
    else if (!z.per && z.datum) zet('Wel een datum, geen periode', `Alleen ${z.datum} staat erin. Spreek met de verzoeker af vanaf en tot wanneer je zoekt.`);
    else if (!z.per) zet('Geen periode genoemd', 'Spreek met de verzoeker een begin- en einddatum af, en leg die vast.');
    if (/\b(why|would like|information|please)\b/i.test(t) && /\bthe\b.*\bthe\b/i.test(t)) zet('Deels in het Engels', 'Deze pagina leest alleen Nederlands goed. Lees de Engelse zinnen zelf na.');
    const uitleg = z.items.some(i => /^\W*(waarom|wanneer|klopt|is het waar)\b|\bwanneer worden|the reason for/i.test(i.t + ' ' + i.na.join(' ')) || z.los && /\bof de\b/i.test(i.t));
    if (uitleg) zet('Vraagt ook om uitleg', 'De Woo gaat over bestaande documenten. Een vraag als waarom of wanneer kun je los daarvan gewoon beantwoorden.');
    if (z.zaak && !s.some(x => /geen Woo-verzoek/.test(x.kop))) zet(z.bedrijf ? 'Raakt een bedrijf of een andere partij' : 'Denk aan een zienswijze', `${z.bedrijf ? 'Vraag' : 'Gaat een stuk over een bedrijf, bewoner of andere organisatie, vraag dan'} zo nodig eerst hun zienswijze voordat je het openbaar maakt (artikel 4:8 Awb). Reken op extra tijd.`);
    else if (z.bedrijf) zet('Raakt een bedrijf of een andere partij', 'Vraag zo nodig eerst hun zienswijze voordat je stukken openbaar maakt (artikel 4:8 Awb).');
    return s;
  }

  function bouw(tekst, o) {
    const gm = new Set((o.gemeenten || []).flatMap(n => [n, ...n.split(/[\s-]+/).filter(w => w.length > 3)]).concat('Den Haag', 'Den Bosch', 'Nederland').map(laag)), eigen = laag(o.gemeente || ''), geen = w => gm.has(laag(w)) || laag(w) === eigen;
    const d = ontleed(tekst), itx = i => [i.t, ...i.na, ...i.subs].join('\n'), vol = [o.onderwerp || '', ...d.intro, ...d.items.map(itx), ...d.toel].join('\n').replace(/https?:\S+(\s\S+\.\S+)?/g, ' ');
    const per = periode(vol, o.periode), A = adressen(vol, geen), S = straten(vol, geen).filter(x => !/^(wind|zonne|sport|speel|recreatie|bedrijven|woon|wagen)park$/i.test(x)), nrs = nummers(vol), kad = kadaster(vol);
    const vak = uniek([...vol.matchAll(/\b(veld|kavel|deelgebied|bouwveld|bouwblok|perceel|sectie)\s([A-Z]?\d+(?:\.\d+)?[a-zA-Z]?)\b/gi)].map(m => laag(m[1]) + ' ' + m[2]));
    const plekken = uniek(A.map(x => x.a)).concat(vak), opA = uniek(A.map(x => laag(x.s))), los = uniek(S).filter(s => !opA.some(a => a.includes(laag(s)) || laag(s).includes(a)));
    const vraagt = d.intro.filter(x => VRAAG.test(x) && !PROC.test(x)).join('\n'), nm = namen(vol + '\n' + vraagt, geen).filter(x => !plekken.concat(los).some(p => laag(p).includes(laag(x.n)) || laag(x.n) === laag(p))), nl = nm.filter(x => !INST.test(x.n)).slice(0, 3).map(x => x.n);
    if (!plekken.length && !los.length && !nl.length && !o.onderwerp) nl.push(...uniek([...vol.matchAll(/(?<![\p{L}-])[A-Z]{2,5}-[a-z]{6,}/gu)].map(m => m[0])).filter(x => !/^(WOO|WOB|PDF|KVK)-|-(verzoek|register|besluit|beleid)$/i.test(x) && !nl.some(y => laag(y) === laag(x))).slice(0, 2));
    const alle = plekken.concat(los);
    // eerst de plekken die het vaakst of in de aanhef staan
    const kop = laag((o.onderwerp || '') + ' ' + d.intro.join(' ')), gew = p => (kop.includes(laag(p)) ? 5 : 0) + laag(vol).split(laag(p)).length;
    alle.sort((a, b) => gew(b) - gew(a));
    const kernen = l => kern(l, alle.concat(nl)).filter(x => laag(x) !== eigen);
    const k = kernen([[o.onderwerp || '', 3], [d.intro.join(' ').slice(0, 900), 1.5], ...d.items.flatMap(i => [[itx(i), d.items.length < 3 ? 2 : 1]])]);
    const cijfers = d.items.filter(i => CIJFER.test(i.t)).length, half = Math.max(1, d.items.length / 2);
    const inItems = x => d.items.filter(i => laag(itx(i)).includes(laag(x))).length;
    const centraal = nrs.concat(alle, nl).filter(x => kop.includes(laag(x)) || inItems(x) >= half);
    const docs = d.items.filter(i => DOC.test(itx(i))).length;
    const z = { ...d, vol, per, plekken: alle, nummers: nrs, kad, namen: nl, kern: k, bedrijf: /\b(B\.?V\.?|N\.?V\.?|restaurant|bedrijf|ontwikkelaar|exploitant|aannemer|stichting|vereniging|zorgaanbieder)\b/i.test(vol) && nl.length > 0 };
    const dt = uniek([...vol.matchAll(/\b\d{1,2} (?:januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december) (?:19|20)\d\d\b/gi)].map(m => laag(m[0]))); z.datum = !per && dt.length === 1 ? dt[0] : '';
    z.zaak = !!o.eigen || cijfers < d.items.length / 3 && (!!o.geplakt || centraal.length > 0 && docs >= d.items.length / 3);
    const regs = uniek([...vol.matchAll(/\b([A-Z]{2,6})[- ]?register\b/g)].map(m => m[1] + '-register'));
    const syn = nl.flatMap(n => /-/.test(n) && !/-[A-Z]|^[A-Z]{2,5}-/.test(n) ? [n.replace(/-/g, '')] : []);
    z.woorden = uniek([...nrs, ...regs, ...alle.slice(0, 6), ...nl, ...syn, ...kad, ...k]).slice(0, 14);
    const s = waar(vol, per, z.zaak); z.waar = s.map(x => x[1]); z.eerst = Math.min(4, s.length); z.sys = s.map(x => x[0]);
    z.wie = uniek([...s.map(x => x[2]).filter(Boolean), ...WIE.map(([w, re]) => [w, (vol.match(new RegExp(re.source, 'gi')) || []).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0])]);
    if (z.sys.includes('mail')) z.wie = uniek([...z.wie, 'informatiebeheer']);
    d.items.forEach(i => { const x = itx(i), l = SYS.filter(([id, , , re]) => re.test(x) && !(id === 'zaak' && !/zaaknummer|correspondentie|bezwaar/i.test(x))); i.waar = (l.length ? l : SYS.filter(y => y[0] === 'doc')).slice(0, 4).map(y => y[1]); i.herkend = DOC.test(x); i.intern = /intern|memo|notitie|concept|advie/i.test(x); i.cijfer = CIJFER.test(i.t); });
    const ow = (o.onderwerp || '').replace(/\s+/g, ' ').replace(/^(onderwerp:\s*)?((woo|wob)-?\s?verzoek\b\s*)?(op grond van (de )?wet open overheid\s*(\(woo\))?\s*)?(inzake|over|betreffende)?\s*(?=\S{3})/i, '').replace(/^documenten (betreffende|over|inzake) /i, '').replace(/\s*\(KvK[^)]*\)?|,? hierna te noemen [‘"“']?[^,’"”']*[’"”']?,?/gi, '').replace(/(,?\s+(en|de|het|een|van|over|inzake|te|omtrent|besluitvorming|monumentn?r\.?))+$/i, '').trim();
    const auto = !alle.length && !nl.length && !ow && d.items.length === 1 ? d.items[0].t.slice(0, 110).replace(/^(woo-?\s?verzoek (inzake|over|betreffende)|ik doe een woo[- ]?verzoek waarbij ik|ik zou graag( een kopie ontvangen van)?|betreft|op grond van de wet open overheid[^,]{0,8} verzoek ik (u )?(om)?)\s*/i, '').replace(/\s\S*$/, ' …') : [alle[0] || nl[0], ...k.slice(0, 2)].filter(Boolean).join(', ');
    z.titel = (ow.length > 24 || ow && alle[0] && ow.includes(alle[0]) ? ow.slice(0, 140) : [ow, auto].filter(Boolean).join(': ')) || 'Onderwerp niet herkend';
    z.titel = z.titel[0].toUpperCase() + z.titel.slice(1);
    // de zin waarin staat waar het hele verzoek over gaat
    const zinnen = d.intro.flatMap(x => x.split(/(?<=[a-z)”"’][.?!])\s+(?=[A-Z])/)).filter(x => VRAAG.test(x) && x.length > 60);
    z.kernzin = zinnen.find(x => /\bover\b|betreft|betrekking|inzake|betreffende|omtrent|m\.b\.t/i.test(x) && !/:$/.test(x)) || zinnen.find(x => /over|betrekking/i.test(x) && !/openbaarmaking van (documenten|stukken|informatie)\.$/i.test(x)) || '';
    z.zoek = plekken.length ? alle.find(p => plekken.includes(p)) : los[0] || nl[0] || k[0] || '';
    // een formulier waar het verzoek zelf niet in staat: niets raden
    if (o.zwak && /^(geef een|wat is|omschrijf|beschrijf|zie |datum)/i.test(d.items[0]?.t || '') && !/woo-?verzoek (over|inzake|tot|m)|openbaarmaking/i.test(vol)&& vol.length < 700 + (o.onderwerp || '').length) { z.titel = 'Onderwerp niet herkend'; z.woorden = nrs; z.kern = []; z.zoek = nrs[0] || ''; z.kernzin = ''; z.items = [{ t: 'Het verzoek zelf staat niet in deze tekst', subs: [], na: [], waar: z.waar.slice(0, 2), herkend: false }]; }
    // wat de behandelaar zelf invult, gaat voor
    if (o.eigen) {
      z.titel = o.eigen.onderwerp;
      if (o.eigen.woorden) z.woorden = o.eigen.woorden;
      else { const t = o.eigen.onderwerp, a = adressen(t, geen).map(x => x.a), st = straten(t, geen).filter(s => !a.some(y => y.includes(s))), n = namen(t + '\n' + t, geen).map(x => x.n); z.woorden = uniek([...a, ...st, ...n, ...t.split(/[^\p{L}\d-]+/u).filter(w => w.length > 3 && !/^\d+$/.test(w) && !MND.test(w) && laag(w) !== eigen && !NIET.test(w) && !/^(over|voor|naar|door|rond|inzake|tussen|vanaf|tijdens|wegens|gemeente)$/i.test(w) && ![...a, ...st, ...n].some(y => laag(y).includes(laag(w)))), ...z.nummers, ...z.plekken.slice(0, 4), ...z.namen]).slice(0, 12); }
      z.zoek = z.woorden[0] || '';
    }
    z.stap = stappen(z, vol);
    z.eig = o.eigen?.eig ? o.eigen.eig.map(naam => ({ naam, rol: 'mee' })) : g.WOOE && z.titel !== 'Onderwerp niet herkend' ? g.WOOE.vind([[z.titel, o.eigen ? 8 : 4], [z.kernzin, 2], [vol, 1]]) : [];
    z.signalen = signalen(vol + (d.proc.length ? '\n' + d.proc.join('\n') : ''), z, o);
    return z;
  }
  g.WOOQ = { bouw, ontleed };
})(typeof window === 'undefined' ? globalThis : window);
