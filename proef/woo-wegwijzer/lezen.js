// Leest een geplakt verzoek: herstelt afgebroken regels uit een pdf of mail en laat briefhoofd, formuliervelden en ondertekening weg.
// Een nette lijst blijft letterlijk zoals hij is. WOOR.lees(tekst) geeft { tekst, geplakt, onderwerp, periode, weg: [], verzoeken: [] }.
(function (g) {
  const MARK = /^\s*(?:(\d{1,2})\s*[.)]+\s*(?=[^\d\s])|([a-z])[.)]\s+|([-*–o])\s+(?=\S)|([•▪➢·])\s*(?=\S)|(-)(?=[A-Za-z(]))/;
  const VELD = /^\s*(onderwerp|betreft|subject|burgerservicenummer|bsn|naam|adres|e-?mail(?:adres)?|telefoon(?:nummer)?|mobiel|verzoek|periode|eerder contact|bijlagen?|datum|from|van|sent|verzonden|to|aan|cc|kantoor|dossier|kenmerk|(?:ons|uw) kenmerk|organisatie)\s*:\s*(.*)$/i;
  const ROMMEL = /^\s*(docnr\w*|e?vjv-?\d+|woo-?\s?verzoek|\d+\s+(ontvangen|afgehandeld)\b.*|automatisch afgehandeld.*|bijlagen:\s*\d+|postbus\s.*|\d{4}\s?[A-Z]{2}\s+[A-Z][\w' -]*|pagina\s+\d+.*|\d+\s*\/\s*\d+|per (aangetekende )?post|.*@[\w.-]+\.\w{2,}\s*|[+\d][\d\s()/-]{7,}|(5\.1\.2\.?\s?\w?\s*)+)\s*$/i;
  const HALLO = /^\s*(geachte?|beste|goede(?:n)?\s?(dag|morgen|middag|avond)|l\.?\s?s\.?,|dear)\b/i;
  const SLOT = /^\s*(met (vriendelijke|hartelijke|beleefde)?\s*(groet|hoogachting)|hoogachtend|mvg\b|m\.v\.g|vriendelijke groet|kind regards|best regards|bij voorbaat (hartelijk )?dank|alvast (hartelijk |vriendelijk )?(dank|bedankt)|dank (u|je) wel)/i;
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
      if (v && /:$/.test(v) && !eind(x) && x.length < 60 && breed > 80) {
        // een rijtje korte regels zonder streepjes na een dubbele punt
        const rij = []; let j = i; while (j < r.length && r[j].trim() && !MARK.test(r[j]) && r[j].trim().length < Math.min(75, .8 * breed) && !eind(r[j])) rij.push(r[j++].replace(/\s+/g, ' ').trim());
        if (rij.length > 1) { rij.forEach(y => klein(y) && uit[uit.length - 1].startsWith('- ') && uit[uit.length - 1].length > 60 ? uit[uit.length - 1] += ' ' + y : uit.push('- ' + y)); i = j - 1; leeg = false; continue; }
      }
      const vorig = (r[i - 1] || '').replace(/\s+/g, ' ').trim().length;
      const door = v && (klein(x) ? !eind(v) || !leeg : !leeg && !eind(v) && (vorig > .6 * breed || /\([^)]*$/.test(v) || /[,–/-]$|\b(de|het|een|van|te|en|of|aan|op|in|bij|dr|dhr|mw)$/i.test(v)));
      if (door || (v && !leeg && !/[:]$/.test(v) && vorig > .84 * breed)) uit[uit.length - 1] = /[a-z]-$/.test(v) && klein(x) && !/^(en|of)\b/.test(x) ? v.slice(0, -1) + x : v + ' ' + x;
      else uit.push(x);
      leeg = false;
    }
    return uit;
  }
  function lees(ruw) {
    const t = tekens(ruw), r = t.split('\n').map(x => x.replace(/\b5\.1\.2\.?\s?e?\b/g, ' ').replace(/<\s*@?[\w.-]*>/g, ' ')), uit = { tekst: ruw, geplakt: false, onderwerp: '', periode: '', weg: [], verzoeken: [] };
    const velden = r.filter(x => /^\s*(burgerservicenummer|from|sent|docnr|e?vjv|eerder contact)/i.test(x)).length, kn = geknipt(r);
    const zoekVeld = re => { const i = r.findIndex(x => { const m = x.match(VELD); return m && re.test(m[1]) && m[2].trim() && !/^organisatie/i.test(m[2]); }); if (i < 0) return ''; let v = r[i].match(VELD)[2].trim(); if (r[i + 1]?.trim() && !VELD.test(r[i + 1]) && !HALLO.test(r[i + 1]) && !eind(v) && v.length > 40 && !MARK.test(r[i + 1])) v += ' ' + r[i + 1].trim(); return v.replace(/\s+/g, ' ').replace(/- (?=[a-z])/g, ''); };
    uit.onderwerp = zoekVeld(/^(onderwerp|betreft|subject)$/i).replace(/^((tweede |aanvullend |nieuw )?(woo|wob)[- ]?verzoek|verzoek (om openbaarmaking )?(op grond van de )?(wet open overheid|woo)?)\s*[-–:]*\s*(inzake|over|betreffende|om openbaarmaking)?\s*/i, '').trim();
    uit.periode = zoekVeld(/^periode$/i);
    if (kn < 2 && !velden) return uit;
    uit.geplakt = true;
    // stukken tekst: het veld Verzoek van een webformulier, en elke brief van aanhef tot groet
    const S = []; let nu = null, kopweg = [];
    const open = s => { nu = { s, l: [] }; S.push(nu); };
    r.forEach(x => {
      const f = x.match(VELD), kaal = x.trim();
      if (f && !(nu && /^(periode|onderwerp|verzoek|van|aan|datum)$/i.test(f[1]) && nu.s === 'brief')) { if (/^verzoek$/i.test(f[1])) { open('veld'); nu.l.push(zonder(f[2])); } else { if (nu?.s === 'veld' || nu?.s === 'brief' && /^(naam|burgerservicenummer|from|subject)$/i.test(f[1])) nu = null; if (f[2].trim()) kopweg.push(kaal); } return; }
      if (ROMMEL.test(x) && kaal) { kopweg.push(kaal); return; }
      if (HALLO.test(x)) { if (!(nu?.s === 'veld' && nu.l.join('').trim().length < 200)) open('brief'); nu.l.push(zonder(x)); return; }
      if (SLOT.test(x)) { if (nu) nu = null; kopweg.push(kaal); return; }
      if (nu) nu.l.push(x); else if (kaal) kopweg.push(kaal);
    });
    let B = S.map(b => ({ ...b, l: plak(b.l) })).filter(b => b.l.join(' ').length > 40 && (b.s === 'veld' || VRAAGT.test(b.l.join(' '))));
    // geen aanhef gevonden: alles tot de groet, vanaf de eerste zin die iets vraagt
    if (!B.length) { const e = r.findIndex(x => SLOT.test(x)), alles = (e > 3 ? r.slice(0, e) : r).filter(x => !ROMMEL.test(x) && !(VELD.test(x) && !/^\s*verzoek/i.test(x))), l = plak(alles), a = l.findIndex(x => x.length > 60 && VRAAGT.test(x)); B = [{ s: 'brief', l: a > 0 ? l.slice(a) : l }]; kopweg = r.filter(x => x.trim() && !alles.includes(x)).map(x => x.trim()).concat(a > 0 ? l.slice(0, a) : []); }
    const brieven = B.filter(b => b.s === 'brief' || b.l.join(' ').length > 350 || b.l.some(x => MARK.test(x))); if (brieven.length && brieven.length < B.length) { if (!uit.onderwerp) uit.onderwerp = B.find(b => !brieven.includes(b)).l.join(' ').slice(0, 160); B = brieven; }
    const eigen = B.filter(b => /wet open|\bwoo\b|\bwob\b/i.test(b.l.join(' ')) || b.l.some(x => MARK.test(x)));
    uit.verzoeken = (eigen.length ? eigen : B).map(b => b.l.join('\n'));
    uit.tekst = uit.verzoeken[0]; uit.weg = [...new Set(kopweg)].filter(x => x.length > 2);
    return uit;
  }
  g.WOOR = { lees, MARK, HALLO, SLOT, zonder };
})(typeof window === 'undefined' ? globalThis : window);
