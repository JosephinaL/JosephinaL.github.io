// Leest een geplakt verzoek: herstelt afgebroken regels uit een pdf of mail en laat briefhoofd, formuliervelden en ondertekening weg.
// Een nette lijst blijft letterlijk zoals hij is. WOOR.lees(tekst) geeft { tekst, geplakt, onderwerp, periode, weg: [], verzoeken: [] }.
(function (g) {
  const MARK = /^\s*(?:(\d{1,2})\s*[.)]+\s*(?=[^\d\s])|([a-z])[.)]\s+|([-*–o])\s+(?=\S)|([•▪➢·])\s*(?=\S)|(-)(?=[A-Za-z(]))/;
  const VELD = /^\s*(onderwerp|betreft|subject|burgerservicenummer|bsn|naam|adres|e-?mail(?:adres)?|telefoon(?:nummer)?|mobiel|verzoek|periode|eerder contact|bijlagen?|datum|from|van|sent|verzonden|to|aan|cc|kantoor|dossier|kenmerk|(?:ons|uw) kenmerk|organisatie)\s*:\s*(.*)$/i;
  const ROMMEL = /^\s*(docnr\w*|e?vjv-?\d+|woo-?\s?verzoek|\d+\s+(ontvangen|afgehandeld)\b.*|automatisch afgehandeld.*|bijlagen:\s*\d+|postbus\s.*|\d{4}\s?[A-Z]{2}\s+[A-Z][\w' -]*|(pagina|page|blad|blz\.?|p\.)\s*\d+(\s*(van|of|\/)\s*\d+)?|pagina\s+\d+.*|[A-Z]{2,5}\d{5,}|retouradres\b.*|.*\bIBAN\b.*|.*\bBIC\b.*\|.*|.*\bKvK\b.*\bBTW\b.*|port betaald|\d+\s*\/\s*\d+|per (aangetekende )?post|.*@[\w.-]+\.\w{2,}\s*|[+\d][\d\s()/-]{7,}|(5\.1\.2\.?\s?\w?\s*)+)\s*$/i;
  // vaste vragen van webformulieren; de tekst eronder is het verzoek
  const W = s => new RegExp('(^|\\n)[ ]*' + s.replace(/ \?/g, '\\s*').replace(/ /g, '\\s+') + '[ ]*', 'gi');
  const FORM = [
    [W('aan wie is (uw|het) verzoek (om openbaarmaking van documenten )?gericht ?[:?]?'), ''], [W('heeft uw verzoek te maken ?(ja|nee)? (page \\d+ )?met u als persoon ?\\??'), ''],
    [W('ik heb de gegevens hierboven goed ingevuld\\.?'), ''], [W('(omschrijf|beschrijf) (hier )?(het onderwerp|uw (woo-?)?verzoek|zo (duidelijk|precies))[^.?:]{0,200}[.?:]'), 'Verzoek: '],
    [W('over welke? (type\\/soort|type|soort|soorten)? ?documenten gaat uw verzoek ?\\?'), ''], [W('(waarover|waar) gaat uw (woo-?)?verzoek( over)? ?\\??'), 'Verzoek: '], [W('uw (informatie|woo-?)verzoek(?= (geachte?|beste)\\b)'), 'Verzoek: '],
    [W('welke (informatie|documenten|stukken) (wilt|vraagt|zoekt) u[^.?:]{0,120}[?:]'), 'Verzoek: '], [W('wilt u verder nog iets toelichten ?\\??'), ''], [W('(voeg eventueel|upload)[^.?:]{0,60}(bijlagen?|bestand(en)?)( toe)?'), 'Bijlagen: ']
  ];
  // namen van invulvelden, in welk formulier dan ook. Staan er veel, dan is de tekst een uitdraai van een formulier
  const INVUL = /^\s*((voor|achter)naam|voorletters?(\(s\))?|voornamen|tussenvoegsel(s|\(s\))?|naam( organisatie)?|bedrijfsnaam|straat(naam)?|huis(nummer|letter|nummertoevoeging)|toevoeging|post(code|adres)|postcode \+ huisnummer|(woon)?plaats|land( nederland)?|telefoon(nummer)?|mobiel( nummer)?|e-?mail(adres)?( bevestigen)?|(registratie|ontvangst|indien)datum|zaak(nummer)?|referentie|kenmerk|eigen kenmerk|contactgegevens|persoonsgegevens|uw gegevens|(benodigde )?gegevens|registratieoverzicht|contactformulier|algemeen contactformulier|contactmogelijkheid|aanhef|geslacht)\b\s*:?(?!\s+(van|over|en|die|dat|in|op|met|is|de|het)\b)[^.?!]{0,40}$/i;
  // zinnen waarin het formulier de invuller aanspreekt
  const AANUW = /\b(onderwerp|beschrijving|omschrijving)\b.{0,90}\b(van )?uw (woo-? ?(ver-? ?zoek)|verzoek|vraag)|document dat u wenst|\bheeft u (over|al) .{0,40}(eerder|onderwerp)|graag zo nauwkeurig|bijlagen? toe(voegen)?\b|als u wilt kunt u hier|omschrijf hier uw/i;
  // losse cijfers en snippers uit een briefhoofd of barcode: alleen als ze op zichzelf staan, anders zijn ze het eind van een zin
  const snipper = (r, i) => /^\s*(\S{1,4}|[-\d\s/.,]{1,12}|\/\w+|[A-Z]{3,5}\d{3})\s*$/.test(r[i]) && (!r[i - 1]?.trim() || /^\s*\S{1,8}\s*$/.test(r[i - 1])) && (!r[i + 1]?.trim() || /^\s*\S{1,8}\s*$/.test(r[i + 1])) && !/[-•–]/.test(r[i].trim()[0] + (r[i].trim().length > 1 ? 'x' : ''));
  const HALLO = /^\s*(geachte?|beste|goede(?:n)?\s?(dag|morgen|middag|avond)|l\.?\s?s\.?,|dear)\b/i;
  const SLOT = /^\s*((veel dank|dank).{0,20} met vriendelijke groet|met (vriendelijke|hartelijke|beleefde)?\s*(groet|hoogachting)|hoogachtend|mvg\b|m\.v\.g|vriendelijke groet|kind regards|best regards|bij voorbaat (hartelijk )?dank|alvast (hartelijk |vriendelijk )?(dank|bedankt)|dank (u|je) wel)/i;
  const VRAAGT = /wet open(baarheid)?|\bwoo\b|\bwob\b|openbaarmaking|verstrek|verzoek|ontvangen|toezenden|informatie|documenten|weten|request/i;
  const tekens = s => s.replace(/\r/g, '').replace(/[\u00ad\u200b-\u200d\ufeff]/g, '').replace(/[\u00a0\u2007\u202f\t]/g, ' ').replace(/\f/g, '\n').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl')
    .replace(/â€™/g, '’').replace(/â€œ|â€\u009d/g, '"').replace(/â€“/g, '–').replace(/\u2011/g, '-').replace(/[\uf0b7\uf0a7\uf02d]/g, '•')
    // sommige pdf's laten de lettercombinatie ti vallen
    .replace(/\b(informa|communica|loca|situa|presenta|no|corresponden|rela|publica|organisa|deﬁni|defini|alterna) (es?|eve?)\b/gi, '$1ti$2').replace(/\b(\w*huisves) ng\b/gi, '$1ting').replace(/\binten eovereenkomst/gi, 'intentieovereenkomst').replace(/\bhee\b/g, 'heeft');
  // de aanhef eraf, wat erachter op dezelfde regel staat blijft
  const zonder = s => HALLO.test(s) ? s.replace(/^\s*[^,:!]{0,70}[,:!]?\s*/, '') : s;
  const eind = s => /[.?!:;]["”’)]*\s*$/.test(s);
  const klein = s => /^\s*[("“‘']?[a-zà-ÿ]/.test(s) && !MARK.test(s);
  function geknipt(r) { let n = 0, v = ''; for (const x of r) { if (!x.trim()) continue; if (v.trim().length >= 40 && !eind(v) && klein(x)) n++; v = x; } return n; }
  function plak(r) {
    const maten = r.map(x => x.trim().replace(/\s+/g, ' ').length).filter(n => n > 40).sort((a, b) => a - b), breed = maten[Math.floor(.92 * maten.length)] || 0, uit = []; let leeg = true;
    const vol = i => { while (i < r.length && !r[i].trim()) i++; return i; };
    for (let i = 0; i < r.length; i++) {
      let x = r[i].replace(/\s+/g, ' ').trim(); if (!x) { leeg = true; continue; }
      const m = x.match(MARK), v = uit[uit.length - 1], par = (!v || eind(v) || v.length < 45) && x.match(/^\d{1,2}\.\d{1,2}\.?\s+(?=[A-Z])/);
      // een streepje zonder spatie midden in een zin is geen opsomming ("voorzieningen en -verenigingen")
      const midden = m && m[5] && !leeg && v && !eind(v) && !v.startsWith('- ') && /^-[a-zà-ÿ]/.test(x) || m && m[5] && !leeg && v && !eind(v) && /\b(en|of|in|den \w+)$/i.test(v);
      if (midden) { uit[uit.length - 1] = v + ' ' + x; continue; }
      if (m) { uit.push((m[1] ? m[1] + '. ' : m[2] ? m[2] + '. ' : '- ') + x.replace(MARK, '')); leeg = false; continue; }
      if (par) { uit.push(x.slice(par[0].length)); leeg = false; continue; }
      if (HALLO.test(x)) { leeg = true; continue; }
      if (v && /:$/.test(v) && klein(x)) {
        let j = i, n = 0, l = 0; while (j < r.length && l < 60 && !MARK.test(r[j])) { const y = r[j].trim(); if (/;$/.test(y)) n++; j++; l++; if (/\.$/.test(y) && n) break; }
        if (n > 1) { const w = r.slice(i, j).map(y => y.replace(/\s+/g, ' ').trim()).filter(Boolean); w.reduce((a, y) => (a.length && !/;$/.test(a[a.length - 1]) ? a[a.length - 1] += (/[a-z]-$/.test(a[a.length - 1]) && !/^(en|of)\b/.test(y) && /^[a-z]/.test(y) ? '' : ' ') + y : a.push(y), a), []).forEach(y => uit.push('- ' + y)); i = j - 1; leeg = true; continue; }
        // regels waar het volgende woord nog op had gepast, zijn niet afgebroken maar losse onderdelen
        const rij = []; let q = i; while (q < r.length && klein(r[q]) && !eind(r[q])) rij.push(r[q++].replace(/\s+/g, ' ').trim());
        if (rij.length > 1 && breed && rij.slice(0, -1).some((y, h) => y.length + 1 + rij[h + 1].split(' ')[0].length <= breed + 1) && !rij.some(y => /([,–-]|\b(de|het|een|van|te|en|of|aan|op|in|bij|voor|om|met|die|dat))$/i.test(y))) { rij.forEach(y => uit.push('- ' + y)); i = q - 1; leeg = true; continue; }
      }
      if (v && /:$/.test(v) && !eind(x) && x.length < 60 && breed > 80) {
        // een rijtje korte regels zonder streepjes na een dubbele punt
        const rij = []; let j = i; while (j < r.length && r[j].trim() && !MARK.test(r[j]) && r[j].trim().length < Math.min(75, .8 * breed) && !eind(r[j])) rij.push(r[j++].replace(/\s+/g, ' ').trim());
        if (rij.length > 1) { rij.forEach(y => klein(y) && uit[uit.length - 1].startsWith('- ') && uit[uit.length - 1].length > 60 ? uit[uit.length - 1] += ' ' + y : uit.push('- ' + y)); i = j - 1; leeg = false; continue; }
      }
      // een nieuw onderdeel in een rij die met puntkomma's is gescheiden
      const punt = [...uit].reverse().find(y => /^- /.test(y)); if (klein(x) && v && punt && /;$/.test(punt) && (v === punt || leeg)) { uit.push('- ' + x); leeg = false; continue; }
      const vorig = (r[i - 1] || '').replace(/\s+/g, ' ').trim().length;
      const datum = v && !leeg && (/\b\d{1,2} [a-z]{3,9}$/i.test(v) && /^\s*(19|20)\d\d\b/.test(x) || !eind(v) && /^\s*\(/.test(x));
      const door = datum || v && (klein(x) ? !eind(v) || !leeg : !leeg && !eind(v) && (vorig > .6 * breed || /\([^)]*$/.test(v) || /[,–/-]$|\b(de|het|een|van|te|en|of|aan|op|in|bij|dr|dhr|mw)$/i.test(v)));
      if (door || (v && !leeg && !/[:]$/.test(v) && vorig > .84 * breed)) uit[uit.length - 1] = /[a-z]-$/.test(v) && klein(x) && !/^(en|of)\b/.test(x) ? v.slice(0, -1) + x : /\b(anti|pro|non)-$/i.test(v) ? v + x : v + ' ' + x;
      else uit.push(x);
      leeg = false;
    }
    // "Kopje: Alle ... Kopje: Verslagen ..." achter elkaar in één alinea
    return uit.flatMap(y => { const d = y.split(/(?<=[a-z)][.?!]) ?(?=[A-Z][\p{L}&/ -]{3,40}: [A-Z])/u); const k = d.filter(z => /^[A-Z][\p{L}&/ -]{3,40}: [A-Z]/u.test(z)).length; return k >= 3 ? d.map(z => /^[A-Z][\p{L}&/ -]{3,40}: /u.test(z) ? '- ' + z : z) : [y]; });
  }
  // een brief met meer verzoeken heeft per verzoek een eigen regel "Betreft: Woo-verzoek ..."
  const BETR = /^\s*(?:betreft|onderwerp)\s*:\s*.*?\b(?:woo|wob)[- ]?verzoek\b[\s:–-]*(.*)$/i;
  function bundel(t) {
    const r = t.split('\n'), k = r.map((x, i) => [i, x.match(BETR)]).filter(x => x[1] && x[1][1].trim()).map(([i, m]) => ({ i, o: m[1].trim() }));
    const alle = k.filter((x, n) => k.findIndex(y => y.o === x.o) === n), los = alle.filter(x => alle.filter(y => y !== x && x.o.toLowerCase().includes(y.o.toLowerCase())).length < 2);
    if (los.length < 2) return null;
    return los.map(x => { const v = k.find(y => y.i > x.i); return { onderwerp: x.o, tekst: r.slice(x.i + 1, v ? v.i : undefined).filter((y, i, l) => !y.trim() || !ROMMEL.test(y) && !snipper(l, i) && y.trim() !== x.o).filter(y => !/^\s*(datum|aan|van)\s*:/i.test(y)).join('\n') }; });
  }
  function lees(ruw) {
    const heel = tekens(ruw), f0 = FORM.reduce((n, [re]) => n + (heel.match(re) || []).length, 0);
    const t = FORM.reduce((x, [re, w]) => x.replace(re, '\n' + w), heel.replace(/^\s*(5\.1\.2\.?\s?\w?\s*)+$\n?/gm, '')).replace(/([^\s.?!:;])\s*\n\s*(?:page|pagina|blad)\s*\d+(?:\s*(?:van|of|\/)\s*\d+)?\s*\n\s*(?=\S)/gi, '$1\n');
    const r = t.split('\n').map(x => x.replace(/\b5\.1\.2\.?\s?e?\b/g, ' ').replace(/<\s*@?[\w.-]*>/g, ' ')), uit = { tekst: ruw, geplakt: false, onderwerp: '', periode: '', weg: [], verzoeken: [] };
    const velden = r.filter(x => /^\s*(burgerservicenummer|from|sent|docnr|e?vjv|eerder contact)/i.test(x)).length + f0, kn = geknipt(r);
    const ml = r.map(x => x.trim().length).filter(n => n > 20).sort((a, b) => a - b), smal = ml.length && ml[Math.floor(.92 * ml.length)] < 60 ? ml[Math.floor(.92 * ml.length)] : 0;
    const zoekVeld = re => { const i = r.findIndex(x => { const m = x.match(VELD); return m && re.test(m[1]) && m[2].trim() && !/^organisatie/i.test(m[2]); }); if (i < 0) return ''; let v = r[i].match(VELD)[2].trim(); if (r[i + 1]?.trim() && !VELD.test(r[i + 1]) && !HALLO.test(r[i + 1]) && !eind(v) && (v.length > 40 || smal && r[i].trim().length > .6 * smal) && !MARK.test(r[i + 1])) v += ' ' + r[i + 1].trim(); return v.replace(/\s+/g, ' ').replace(/- (?=[a-z])/g, ''); };
    uit.onderwerp = zoekVeld(/^(onderwerp|betreft|subject)$/i).replace(/^((tweede |aanvullend |nieuw )?(woo|wob)[- ]?verzoek|verzoek (om openbaarmaking )?(op grond van de )?(wet open overheid|woo)?)\s*[-–:]*\s*(inzake|over|betreffende|om openbaarmaking)?\s*/i, '').replace(/^[\s,.;:–-]+|[\s,;:–-]+$/g, '').trim(); if (uit.onderwerp.length < 9) uit.onderwerp = '';
    uit.periode = zoekVeld(/^periode$/i);
    const invul = new Set(r.filter(x => INVUL.test(x)).map(x => x.trim().toLowerCase().split(/[\s:]/)[0])).size; uit.formulier = invul >= 5;
    if (kn < 2 && !velden && !uit.formulier) return uit;
    if (uit.formulier) for (let i = 0; i < r.length; i++) if (INVUL.test(r[i])) { uit.weg.push(r[i].trim()); r[i] = ''; }
    uit.geplakt = true;
    const bd = bundel(t); if (bd) { uit.bundel = bd.map(x => x.onderwerp); uit.verzoeken = bd.map(x => plak(x.tekst.split('\n')).join('\n')); uit.tekst = uit.verzoeken[0]; return uit; }
    // een los streepje hoort bij de regel eronder
    for (let i = 0; i < r.length - 1; i++) if (/^\s*[-•–]\s*$/.test(r[i]) && /^\s*[a-zà-ÿ]/i.test(r[i + 1])) { r[i + 1] = '- ' + r[i + 1].trim(); r[i] = ''; }
    // stukken tekst: het veld Verzoek van een webformulier, en elke brief van aanhef tot groet
    const S = []; let nu = null, kopweg = [];
    const open = s => { nu = { s, l: [] }; S.push(nu); };
    r.forEach((x, i) => {
      const f = x.match(VELD), kaal = x.trim();
      if (f && !(nu && /^(periode|onderwerp|verzoek|van|aan|datum)$/i.test(f[1]) && nu.s === 'brief')) { if (/^verzoek$/i.test(f[1])) { open('veld'); nu.l.push(zonder(f[2])); } else { if (nu?.s === 'veld' || nu?.s === 'brief' && /^(naam|burgerservicenummer|from|subject)$/i.test(f[1])) nu = null; if (f[2].trim()) kopweg.push(kaal); } return; }
      if (kaal && (ROMMEL.test(x) || snipper(r, i))) { kopweg.push(kaal); return; }
      if (HALLO.test(x)) { if (!(nu?.s === 'veld' && nu.l.join('').trim().length < 200)) open('brief'); nu.l.push(zonder(x)); return; }
      if (SLOT.test(x)) { if (nu) nu = null; kopweg.push(kaal); return; }
      if (nu) nu.l.push(x); else if (kaal) kopweg.push(kaal);
    });
    let B = S.map(b => ({ ...b, l: plak(b.l) })).filter(b => b.l.join(' ').length > 40 && (b.s === 'veld' || VRAAGT.test(b.l.join(' '))));
    // geen aanhef gevonden: alles tot de groet, vanaf de eerste zin die iets vraagt
    if (!B.length) { const e = r.findIndex(x => SLOT.test(x)), alles = (e > 3 ? r.slice(0, e) : r).filter(x => !ROMMEL.test(x) && !(VELD.test(x) && !/^\s*verzoek/i.test(x))), l = plak(alles), a = l.findIndex(x => x.length > 60 && VRAAGT.test(x)); B = [{ s: 'brief', l: a > 0 ? l.slice(a) : l }]; kopweg = r.filter(x => x.trim() && !alles.includes(x)).map(x => x.trim()).concat(a > 0 ? l.slice(0, a) : []); }
    const brieven = B.filter(b => b.s === 'brief' || b.l.join(' ').length > 350 || b.l.some(x => MARK.test(x))); if (brieven.length && brieven.length < B.length) { if (!uit.onderwerp) uit.onderwerp = B.find(b => !brieven.includes(b)).l.join(' ').slice(0, 160); B = brieven; }
    const eigen = B.filter(b => /wet open|\bwoo\b|\bwob\b/i.test(b.l.join(' ')) || b.l.some(x => MARK.test(x)));
    if (uit.formulier) { uit.zwak = !S.length; [B, eigen].forEach(q => q.forEach(b => { const l = b.l.flatMap(x => AANUW.test(x) && x.length > 160 ? x.split(/(?<=[.?!:])\s+/) : [x]).filter(x => !(AANUW.test(x) && !/wet open overheid/i.test(x) && x.length < 260)); if (l.join('').trim().length > 20) b.l = l; })); }
    uit.verzoeken = (eigen.length ? eigen : B).map(b => b.l.join('\n'));
    uit.tekst = uit.verzoeken[0]; uit.weg = [...new Set(uit.weg.concat(kopweg))].filter(x => x.length > 2);
    return uit;
  }
  g.WOOR = { lees, MARK, HALLO, SLOT, zonder };
})(typeof window === 'undefined' ? globalThis : window);
