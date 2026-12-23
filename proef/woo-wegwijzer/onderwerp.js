// Onderwerp van het hele verzoek: welk instrument past erbij? Op de trefwoorden van de instrumenten, zonder AI.
(function (g) {
  // te algemeen om een onderwerp aan te wijzen
  const VAAG = new Set('bomen boomkroon advies melding zorg wijk raad begeleiding programma monitor voortgang toezicht handhaving doelen bereik eigendom verkoop bag duo rvo rivm coa geld subsidie personen kinderen jongeren huisarts groen gas glas buurt buurten inwoners energie subsidies bijdragen instellingen stichtingen verenigingen zorg geweld vermogen ministerie rijk frequentie programma\'s baten lasten uitgaven inkomsten financiën begroting balans koppelen voorzieningen kantoor eigenaar-bewoner economie verkeer huurders gezinnen starters huisvesting regen flats bedrijven ondernemers iv3 griffie verordening verordeningen vng reserves station bouwjaar vergunningen school sport cultuur welzijn piek ouderen deadline doelgroep perceel vastgoed eigen gegevens inkomenstoeslag participatiewet nulmeting levering bereikbaarheid'.split(' '));
  const norm = s => ' ' + String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const kop = v => v.split(/(?:^|\n)\s*(?:1[.)]|[-•*])\s/)[0];
  let I = [];
  function laad(kaarten) {
    I = kaarten.filter(k => k.t === 'Instrument' && k.u && k.w).map(k => ({ k, w: [...new Set(k.w.split(',').map(x => x.trim().toLowerCase()).filter(x => x.length > 2 && !VAAG.has(x)))].map(norm) }));
    const df = {}; I.forEach(x => x.w.forEach(w => df[w] = (df[w] || 0) + 1)); I.forEach(x => x.df = df);
  }
  // een lang trefwoord telt ook als begin van een samenstelling (inburgering → inburgeringsbeleid)
  const raak = (t, w) => t.includes(w) || (w.length > 9 && t.includes(w.trimEnd()));
  function vind(verzoek, vragen) {
    const aanhef = norm(kop(verzoek)), V = vragen.map(norm);
    const r = I.map(x => {
      let s = 0; const kern = [];
      for (const w of x.w) { const a = raak(aanhef, w) ? 1 : 0, n = V.filter(v => raak(v, w)).length; if (!a && !n) continue; s += (2 * a + n) * Math.log(1 + I.length / x.df[w]) * (norm(x.k.n).includes(w.trimEnd()) ? 1.5 : 1); if (a || n > 1 || V.length === 1) kern.push([w.trim(), 2 * a + n]); }
      return { k: x.k, s, kern: kern.sort((p, q) => q[1] - p[1] || q[0].length - p[0].length).map(y => y[0]) };
    }).filter(x => x.kern.length && x.s >= 8).sort((a, b) => b.s - a.s);
    return r.length ? r.filter(x => x.s >= .75 * r[0].s).slice(0, 2) : [];
  }
  // hoort deze vraag bij het onderwerp? Ja als het woord erin staat, of als het onderwerp in de aanhef staat
  const hoort = (o, vraag, verzoek) => { const t = norm(vraag), a = norm(kop(verzoek)); return o.kern.some(w => raak(t, ' ' + w + ' ')) || o.kern.some(w => raak(a, ' ' + w + ' ')); };
  // eerste letters van de onderwerpwoorden, om kaarten van een ander onderwerp weg te laten
  const ALG = /^(per|gemeente|wijk|buurt|naar|voor|van|het|een|iv3|beeld|kaart|lijst|eigen|geen|nog|versus)$/;
  const stammen = l => [...new Set(l.flatMap(x => (norm(x.k.n) + x.kern.join(' ')).split(/\s+/)).filter(w => w.length > 2 && !ALG.test(w)).map(w => w.slice(0, 5)))];
  // Het woord waar het verzoek over gaat, ook als er geen instrument bij past ("over het nieuwe zwembad"). Alleen uit de inleiding.
  const LEEG = /^(woo|woo-verzoek|wet|open|overheid|grond|verzoek\w*|openbaarmaking|openbaar|document\w*|stukken|informatie|gegevens|gemeente\w*|beleid|planning|financiering|uitvoering|organisatie|kwaliteit|toegang|betrekking|hebben|heeft|periode|januari|februari|maart|april|juni|juli|augustus|september|oktober|november|december|heden|vanaf|sinds|binnen|volgende|onderwerpen|vragen|graag|ontvang\w*|nieuwe?|oude|geachte|heer|mevrouw|onderwerp|beroep|alle|tussen|laatste|jaren|afgelopen|rondom|inzake|bestuur\w*|ontwikkeling|besluitvorming|met|vraag|renovatie|nieuwbouw|bouw|aanleg|sloop|verkoop|sluiting|vervanging|plaatsing|locatie)$/i;
  function woord(verzoek, vragen) {
    const h = kop(verzoek); if (h.trim() === verzoek.trim() || !h.trim()) return '';
    const V = vragen.map(v => v.toLowerCase()), bij = (h.match(/([\p{L}-]{5,})\s+(binnen|in) (uw|de|onze) gemeente/iu) || [])[1], over = (h.split(/\bover\b|betrekking (?:hebben )?op/i).slice(1).join(' ') || '').match(/[\p{L}-]{5,}/gu) || [];
    const k = [...new Set(over.map(x => x.toLowerCase()))].filter(x => !LEEG.test(x) && !/en$/.test(x + ' ') || x === bij?.toLowerCase());
    const s = k.filter(x => !LEEG.test(x)).map((x, i) => [x, 3 * V.filter(v => v.includes(x.slice(0, 7))).length + (x === bij?.toLowerCase() ? 5 : 0) + (over.some(y => /^\p{Lu}/u.test(y) && y.toLowerCase() === x) ? .5 : 0) - i / 10]).sort((a, b) => b[1] - a[1]);
    return s.length ? s[0][0] : '';
  }
  g.WOOT = { laad, vind, hoort, stammen, woord };
})(typeof window === 'undefined' ? globalThis : window);
