// Woo-vragen over inburgering. De cijfers en de rekenregels komen uit inburgering.html zelf (DUO, open data Wet inburgering 2021),
// die hier wordt opgehaald: het deel van het script tot aan het scherm wordt uitgevoerd, zonder kopie.
(function (g) {
  const BASIS = g.WOO_BASIS || '../../';
  const SOORT = [
    ['contact', /correspondentie|e-?mails?\b|brie(f|ven)\b|appberichten|whatsapp|notulen|gespreksverslag|verslag(en)? van (de |het |alle )?(overleg|gesprek|vergadering|bijeenkomst)|\bmemo('?s|randum|randa)?\b|^\W*(de |het |alle )?agenda/i],
    ['contract', /contract|overeenkomst|aanbieders|taalaanbieder|aanbested|inkoop/i],
    ['evaluatie', /evaluatie|onderzoek|effectiviteit/i],
    ['rapport', /rapportage|rapport(en)?\b|managementinformatie/i],
    ['kosten', /kosten|uitgaven|budget|bedrag|\blasten\b|financi/i],
    ['duur', /doorlooptijd|hoe lang|gemiddelde (duur|tijd)|tijdsduur/i],
    ['termijn', /termijn|te laat|niet (op )?tijd/i],
    ['afgerond', /afgerond|voldaan|geslaagd|behaald|succesvol|examen/i],
    ['lopend', /momenteel|op dit moment|\bvolg(t|en)\b|lopende|nog inburgeringsplichtig/i],
    ['route', /route/i],
    ['instroom', /aantal|hoeveel|aangemeld|instroom/i]
  ];
  const soort = zin => { if (!/inburger|leerroutes?\b|zelfredzaamheidsroute|z-route/i.test(zin)) return null; const s = SOORT.find(([, re]) => re.test(zin)); return s ? s[0] : null; };
  let kern = null;
  async function laad() {
    const r = await fetch(BASIS + 'inburgering.html'); if (!r.ok) throw Error('HTTP ' + r.status);
    const h = await r.text(), a = h.indexOf("const VERSIE = '"), b = h.indexOf('const alleDoel = [0, 1, 2];');
    if (a < 0 || b < a) throw Error('rekenkern niet gevonden');
    return new Function('document', h.slice(a, b) + '\nreturn { D, NL, JAREN, STAND, VERSIE, totaal, som };')({ querySelector: () => ({}) });
  }
  async function haal(code) {
    kern = kern || laad().catch(e => { kern = null; throw e; });
    const K = await kern, o = K.D[code]; if (!o) throw Error('gemeente onbekend');
    const al = [0, 1, 2], J = K.JAREN;
    // optellen over jaargroepen: n = gepubliceerd, leeg = aantal groepjes van 1 tot 4 dat DUO niet toont
    const tel = (van, f) => J.reduce((t, j, i) => { if (j < van) return t; const s = K.som(o, i, al, f); return { n: t.n + s.n, leeg: t.leeg + s.leeg }; }, { n: 0, leeg: 0 });
    const jaren = J.map((j, i) => ({ j, ...K.totaal(o, i, al) })), tot = jaren.reduce((a, x) => a + x.n, 0);
    const dek = tot ? tel(0, () => true).n / tot : 0;
    return { stand: K.STAND, versie: K.VERSIE, jaren, tot, dek, tel, eerste: J[0], laatste: J[J.length - 1] };
  }
  g.WOOI = { soort, haal };
})(typeof window === 'undefined' ? globalThis : window);
