// Regels van de proef: tekst in delen, per deel een voorstel voor de route.
(function (g) {
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const STOP = new Set(('de het een en of van voor in op aan met tot bij te is zijn er die dat dit deze per om uit over naar door als dan niet wel ook alle alles ik wij u uw wat welke hoeveel aantal aantallen gemeente gemeentelijke gemeenten jaar jaren periode informatie overzicht cijfers gegevens documenten stukken graag ontvangen vraag verzoek sinds tussen onder worden werd werden wordt was waren heeft hebben kreeg kregen ons onze binnen afgelopen gemiddelde gemiddeld totaal percentage deel komt inwoners personen eigen hun zich mensen andere geldende rond').split(' '));
  const stam = w => { let s = w; if (s.length > 5) s = s.replace(/(en|e|s)$/, ''); return s.replace(/(.)\1$/, '$1').replace(/v$/, 'f').replace(/z$/, 's'); };
  const woorden = s => [...new Set(norm(s).split(' ').filter(w => (w.length > 2 || w === 'ww') && !STOP.has(w) && !/^\d+$/.test(w)).map(stam))];
  let K = [], df = {};
  function laad(kaarten) {
    K = kaarten.map(k => ({ k, n: woorden(k.n), f: woorden(k.f + ' ' + (k.w || '')), t: woorden(k.t) })); df = {};
    K.forEach(x => new Set([...x.n, ...x.f]).forEach(w => df[w] = (df[w] || 0) + 1));
  }
  const raak = (w, l) => l.includes(w) ? 1 : (w.length >= 6 && l.some(x => x.length >= 6 && (x.includes(w) || w.includes(x)))) ? .6 : 0;
  function zoek(tekst) {
    const q = woorden(tekst); if (!q.length) return [];
    const gew = w => Math.log(1 + K.length / (1 + (df[w] || 0)));
    if (q.length < 3 && q.some(w => !K.some(x => raak(w, x.n) || raak(w, x.f)))) return [];
    const max = q.reduce((a, w) => a + gew(w), 0);
    return K.map(x => { let s = 0, tr = 0; q.forEach(w => { const h = Math.max(raak(w, x.n), .6 * raak(w, x.f), .3 * raak(w, x.t)); if (h > .3) tr++; s += h * gew(w); }); const rev = x.n.length ? x.n.filter(w => q.some(y => raak(y, [w]))).length / x.n.length : 0; return { k: x.k, s: s / max, tr, rev }; })
      .filter(r => r.s >= .34).sort((a, b) => (b.s + .2 * b.rev + (b.k.b === 'open' ? .05 : 0)) - (a.s + .2 * a.rev + (a.k.b === 'open' ? .05 : 0))).filter((r, i, l) => l.findIndex(y => y.k.n === r.k.n) === i).slice(0, 3);
  }
  const RE = {
    contact: /e-?mails?\b|correspondentie|whatsapp|sms|appberichten|brie(f|ven)\b|communicatie|gespreksverslag|notulen|memo|contacten tussen/i,
    dossier: /dossier|advie(s|zen)\b|rapport|contract|overeenkomst|offerte|handhaving|bezwaar|klacht|zienswijze|onderliggende|besluitvorming|onderzoek naar|onderzoeken|evaluatie|stukken|documenten/i,
    besluit: /vergunning|verkeersbesluit|ontheffing|bestemmingsplan|omgevingsplan|bekendmaking/i,
    regel: /verordening|beleidsregel|subsidieregeling|mandaat|aanwijzingsbesluit/i,
    raad: /raadsbesluit|raadsvoorstel|raadsvragen|moties?\b|amendement|raadsbrief|collegebesluit|besluitenlijst/i,
    cijfer: /hoeveel|aantal|percentage|cijfers|gemiddeld|wachttijd|doorlooptijd|\bkosten\b|uitgaven|bedrag|hoe vaak|hoe lang/i,
    proces: /wacht(en|tijd|lijst)|doorlooptijd|kreeg.*hulp|kregen.*hulp|geholpen|afgewezen|toegekend|afgehandeld|opgelegd|behandeld|ingediend/i,
    adres: /\b[A-Z][\w'’-]*(straat|weg|laan|plein|kade|dijk|singel|hof|pad|steeg)\s+\d+/,
    prive: /personeelsdossier|salaris van|namen? van (de )?(medewerkers|ambtenaren)|telefoonnummers?|priv[eé]adres|persoonsgegevens van/i,
    eigen: /\bmijn (eigen )?(uitkering|aanslag|zaak|dossier|aanvraag|bezwaar|schuld|boete|gegevens|woning)/i,
    ruim: /^\W*\d*\W*(alles|alle informatie|alle documenten|informatie)\b/i,
    beleefd: /^(geacht|beste|met vriendelijke|hoogachtend|bij voorbaat|alvast|dank|graag verneem|ik zie uw|met een beroep|op grond van de wet open|hierbij (doe|verzoek))/i,
    vorm: /^(ik (ontvang|krijg|zie)|graag (ontvang|digitaal|in )|bij voorkeur|(de|deze) (informatie|gegevens|stukken|documenten) (graag|ontvang))(?!.*(hoeveel|aantal)).*(digitaal|excel|csv|pdf|machineleesbaar|per e-?mail)/i
  };
  const vorm = tekst => delen(tekst).find(s => RE.vorm.test(s)) || '';
  const deel = tekst => delen(tekst).filter(s => !RE.vorm.test(s));
  // Zijn de vragen genummerd, dan is de tekst ervoor de aanhef. Een vraagteken in de aanhef maakt het toch een vraag.
  function delen(tekst) {
    const t = tekst.replace(/\r/g, ''), n = t.search(/(^|\n)\s*1[.)]\s/);
    const kop = n > 0 && /\n\s*2[.)]\s/.test(t) ? t.slice(0, n) : '';
    return kop && !/\?/.test(kop) ? snij(t.slice(n)) : snij(t);
  }
  function snij(tekst) {
    return tekst.replace(/\r/g, '').split(/\n+|(?<=[?;])\s+|(?<=[a-z)]\.)\s+(?=[A-Z])/).map(s => s.replace(/^\s*(\d+[.)]|[a-z][.)]|[-•*–])\s*/, '').trim()).filter(s => s.length > 8 && !RE.beleefd.test(s) && !/:$/.test(s));
  }
  function beoordeel(s) {
    const h = {}; for (const k in RE) h[k] = RE[k].test(s);
    const m = (h.contact || (h.dossier && !h.cijfer)) ? [] : zoek(s);
    const o = { s, m, let: [], contact: h.contact, bron: h.regel ? 'r' : (h.adres || h.besluit) ? 'b' : 'br', zoek: !h.eigen && !h.prive && (!h.cijfer || h.regel || h.besluit) };
    if (h.adres) o.let.push('Er staat een adres in: zoek ook op het BAG-nummer.');
    if (h.eigen) { o.r = 'buiten'; o.w = 'Dit gaat over de eigen situatie van de vrager. Dat loopt via inzage of de vakafdeling; de Woo maakt openbaar voor iedereen.'; o.m = []; }
    else if (h.prive) { o.r = 'buiten'; o.w = 'Er wordt gevraagd naar persoonsgegevens. Leg dit eerst voor aan de jurist of de privacyfunctionaris.'; o.m = []; }
    else if (h.contact) { o.r = 'dossier'; o.w = 'Er wordt gevraagd naar contacten of berichten. Die staan nooit in open data.'; }
    else if (h.cijfer) {
      const kern = (s.match(/wacht|doorlooptijd|afgewezen|toegekend|opgelegd|afgehandeld|geholpen/i) || ['hulp'])[0].toLowerCase();
      if (m.length && h.proces && m[0].k.b !== 'intern' && !(m[0].k.n + ' ' + m[0].k.f).toLowerCase().includes(kern)) { const x = m.findIndex(r => r.k.b === 'intern'); if (x > 0) m.unshift(m.splice(x, 1)[0]); o.r = 'intern'; o.w = 'De vraag gaat over wat de gemeente zelf deed. Dat staat in eigen gegevens; het open cijfer hiernaast is hooguit achtergrond.'; }
      else if (m.length) { const b = m[0].k.b; o.r = b === 'open' ? 'openbaar' : b === 'keten' ? 'ander' : 'intern'; o.w = 'Een vraag naar een cijfer. De best passende indicator is ' + (b === 'open' ? 'open.' : b === 'keten' ? 'bekend bij een andere organisatie.' : 'alleen met eigen gegevens te vullen.'); }
      else { o.r = 'intern'; o.w = 'Een vraag naar een cijfer, maar geen indicator past. Vraag na of het in een eigen systeem staat.'; }
    }
    else if (h.regel) { o.r = 'openbaar'; o.w = 'Een geldende regeling staat in de lokale regelgeving op overheid.nl.'; o.l = ['Lokale regelgeving', 'https://lokaleregelgeving.overheid.nl']; }
    else if (h.raad) { o.r = 'openbaar'; o.w = 'Een openbaar raadsstuk staat in het raadsinformatiesysteem van de gemeente.'; }
    else if (h.besluit) { o.r = h.dossier ? 'dossier' : 'openbaar'; o.w = h.dossier ? 'Het besluit is bekendgemaakt, de stukken eronder niet.' : 'Een verleende vergunning of een besluit is meestal bekendgemaakt.'; o.l = ['Officiële bekendmakingen', 'https://www.officielebekendmakingen.nl']; }
    else if (h.ruim) { o.r = 'navragen'; o.w = 'De vraag is ruim. Help de verzoeker te preciseren: welk besluit, welke periode, welk soort stuk?'; }
    else if (h.dossier || h.adres) { o.r = 'dossier'; o.w = 'Er wordt gevraagd naar stukken over één zaak of plek.'; }
    else if (m.length && m[0].s > .5) { o.r = m[0].k.b === 'open' ? 'openbaar' : m[0].k.b === 'keten' ? 'ander' : 'intern'; o.w = 'Het onderwerp lijkt op een bekende indicator.'; }
    else { o.r = 'navragen'; o.w = 'Niet te zien of het om een cijfer of een stuk gaat.'; }
    if (h.contact && h.besluit) o.l = ['Officiële bekendmakingen', 'https://www.officielebekendmakingen.nl'];
    if (o.r === 'dossier') o.m = [];
    return o;
  }
  g.WOO = { laad, deel, vorm, beoordeel, zoek };
})(typeof window === 'undefined' ? globalThis : window);
