// Zoekt in de officiële bekendmakingen en de lokale regelgeving (KOOP, overheid.nl). Stuurt alleen gemeente en zoekwoorden mee.
(function (g) {
  const WEG = new Set('de het een en of van voor in op aan met tot bij te is zijn er die dat dit deze per om uit over naar door als dan niet wel ook alle alles ik wij u uw wat welke hoeveel hoe lang aantal gemeente gemeentelijke jaar jaren periode informatie overzicht cijfers gegevens documenten stukken graag vraag verzoek verzoeken sinds tussen onder betreffende betrekking inzage besluit woo volledige dossier dossierinformatie verleende onderliggende adviezen advies correspondentie e-mails mails emails communicatie geldende aanvraag wethouder ontwikkelaar omtrent gevraagd diversen etc mogelijke vervolg documentatie samenwerking toekomstplannen huidige toekomstige ontwikkeling ontwikkelingen brief daarvan gemaakte afspraken nabij hoogte tegenover'.split(' '));
  const ADRES = /\b((?:[A-Z][\w'’.-]*\s+){0,3}?[A-Z][\w'’ûâêôúé-]*?(?:straat|weg|laan|plein|kade|dijk|singel|hof|pad|steeg|wei|wal|gracht|markt|lân|dyk|dreef|park))\s+(\d+[a-zA-Z]?)\b/;
  function termen(s, gem) {
    const a = s.match(ADRES) || s.match(/\b([A-Z][\p{L}'’-]{3,})\s+(\d{1,3}[a-zA-Z]?)\b/u); if (a && !WEG.has(a[1].toLowerCase())) return a[1] + ' ' + a[2];
    const gm = new Set(String(gem || '').toLowerCase().split(/\s+/));
    const w = s.replace(/\(.*?\)/g, ' ').replace(/[^\p{L}\p{N}\s'’-]/gu, ' ').split(/\s+/).filter(x => (x.length > 2 || /^[A-Z]{2}$/.test(x)) && !gm.has(x.toLowerCase()) && !WEG.has(x.toLowerCase()) && !/^\d+$/.test(x));
    const eigen = w.filter((x, i) => i > 0 && /^[A-Z]/.test(x));
    return (eigen.length >= 2 ? eigen : w).slice(0, 3).join(' ');
  }
  const namen = n => { const m = n.match(/^(.*) \(([A-Za-z]+)\.\)$/); return m ? [m[1] + ' (' + m[2] + ')', m[1], n] : [n]; };
  const schoon = s => s.replace(/["\\]/g, ' ').trim();
  async function haal(url) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return new DOMParser().parseFromString(await r.text(), 'text/xml'); } finally { clearTimeout(t); }
  }
  const T = (e, n) => { const x = e.getElementsByTagNameNS('*', n)[0]; return x ? x.textContent.trim() : ''; };
  const veilig = u => /^https:\/\/[\w.-]+\.(overheid|officielebekendmakingen)\.nl\//.test(u) || /^https:\/\/(zoek\.)?officielebekendmakingen\.nl\//.test(u) ? u : '';
  async function bekend(gem, term) {
    const w = schoon(term).split(/\s+/).filter(Boolean); if (!w.length) return { n: 0, r: [], waar: 'titel' };
    for (const naam of namen(gem)) for (const waar of ['titel', 'tekst']) {
      const deel = waar === 'titel' ? w.map(x => `dt.title="${x}"`).join(' and ') : w.map(x => `cql.textAndIndexes="${x}"`).join(' and ');
      const x = await haal('https://repository.overheid.nl/sru?operation=searchRetrieve&version=2.0&maximumRecords=5&startRecord=1&query=' + encodeURIComponent(`c.product-area==officielepublicaties and dt.creator=="${schoon(naam)}" and ${deel} sortBy dt.available/sort.descending`));
      const n = +T(x, 'numberOfRecords') || 0;
      if (n) return { n, waar, r: [...x.getElementsByTagNameNS('*', 'record')].map(e => ({ t: T(e, 'title'), d: T(e, 'available') || T(e, 'modified'), u: veilig(T(e, 'preferredUrl') || T(e, 'preferred_url') || T(e, 'identifier')) })) };
    }
    return { n: 0, r: [], waar: 'tekst' };
  }
  async function regels(gem, term) {
    const w = schoon(term).split(/\s+/).filter(x => x && !/^\d/.test(x)); if (!w.length) return { n: 0, r: [] };
    const nu = new Date().toISOString().slice(0, 10);
    for (const naam of namen(gem)) {
      const x = await haal('https://zoekservice.overheid.nl/sru/Search?x-connection=cvdr&operation=searchRetrieve&version=1.2&maximumRecords=200&startRecord=1&query=' + encodeURIComponent(`dcterms.creator="${schoon(naam)}" and ` + w.map(y => `dcterms.title="${y}"`).join(' and ')));
      const r = [...x.getElementsByTagNameNS('*', 'record')].map(e => ({ t: T(e, 'title'), d: T(e, 'inwerkingtredingDatum'), e: T(e, 'uitwerkingtredingDatum'), u: veilig(T(e, 'preferred_url')) })).filter(a => a.d && a.d <= nu && (!a.e || a.e > nu)).sort((a, b) => a.d < b.d ? 1 : -1);
      if (r.length) return { n: r.length, r: r.slice(0, 5) };
    }
    return { n: 0, r: [] };
  }
  // geldende regels met minstens een van deze woorden in de titel
  async function regelsEen(gem, woorden, leges) {
    const nu = new Date().toISOString().slice(0, 10);
    for (const naam of namen(gem)) {
      const x = await haal('https://zoekservice.overheid.nl/sru/Search?x-connection=cvdr&operation=searchRetrieve&version=1.2&maximumRecords=200&startRecord=1&query=' + encodeURIComponent(`dcterms.creator="${schoon(naam)}" and dcterms.title any "${schoon(woorden)}"`));
      const r = [...x.getElementsByTagNameNS('*', 'record')].map(e => ({ t: T(e, 'title'), d: T(e, 'inwerkingtredingDatum'), e: T(e, 'uitwerkingtredingDatum'), u: veilig(T(e, 'preferred_url')) })).filter(a => a.d && a.d <= nu && (!a.e || a.e > nu) && !/mandaat|machtiging|aanwijzing|delegatie|volmacht|commissie/i.test(a.t) && /leges/i.test(a.t) === !!leges).sort((a, b) => a.d < b.d ? 1 : -1);
      if (r.length) return r;
    }
    return [];
  }
  // Handhavingsbeleid voor het omgevingsrecht: vaste woorden in de titel, ook wat na `van` nog gold.
  async function beleid(gem, van, past) {
    const nu = new Date().toISOString().slice(0, 10), uit = [], grens = van && van < nu ? van : nu; let fout = 0;
    for (const naam of namen(gem)) {
      const [c, b] = await Promise.all([
        haal('https://zoekservice.overheid.nl/sru/Search?x-connection=cvdr&operation=searchRetrieve&version=1.2&maximumRecords=200&startRecord=1&query=' + encodeURIComponent(`dcterms.creator="${schoon(naam)}" and dcterms.title any "handhavingsbeleid handhavingsstrategie handhavingstrategie handhavingsplan handhavingsprogramma uitvoeringsstrategie VTH VTH-beleid VTH-beleidsplan"`)).catch(() => (fout++, null)),
        haal('https://repository.overheid.nl/sru?operation=searchRetrieve&version=2.0&maximumRecords=100&startRecord=1&query=' + encodeURIComponent(`c.product-area==officielepublicaties and dt.creator=="${schoon(naam)}" and (${['handhavingsbeleid', 'handhavingsstrategie', 'handhavingstrategie', 'handhavingsprogramma', 'uitvoeringsstrategie', 'VTH', 'VTH-beleid', 'VTH-beleidsplan'].map(w => `dt.title="${w}"`).join(' or ')}) sortBy dt.available/sort.descending`)).catch(() => (fout++, null))]);
      if (c) for (const e of c.getElementsByTagNameNS('*', 'record')) uit.push({ t: T(e, 'title'), d: T(e, 'inwerkingtredingDatum'), e: T(e, 'uitwerkingtredingDatum'), u: veilig(T(e, 'preferred_url')), regel: 1 });
      if (b) for (const e of b.getElementsByTagNameNS('*', 'record')) uit.push({ t: T(e, 'title'), d: T(e, 'available') || T(e, 'modified'), u: veilig(T(e, 'preferredUrl') || T(e, 'preferred_url') || T(e, 'identifier')) });
    }
    if (fout && !uit.length) throw Error('geen antwoord');
    const k = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), gezien = new Set();
    return uit.filter(x => x.d && x.u && past(x.t) && (x.regel ? !x.e || x.e > grens : x.d >= grens)).sort((a, b) => (b.regel || 0) - (a.regel || 0) || (a.d < b.d ? 1 : -1))
      .filter(x => !gezien.has(k(x.t)) && gezien.add(k(x.t))).sort((a, b) => a.d < b.d ? 1 : -1).map(x => ({ ...x, oud: !!(x.e && x.e <= nu) }));
  }
  g.WOOZ = { namen, termen, bekend, regels, regelsEen, beleid };
})(typeof window === 'undefined' ? globalThis : window);
