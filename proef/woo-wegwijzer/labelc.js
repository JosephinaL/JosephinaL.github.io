// Woo-vragen over de energielabel C-plicht voor kantoren. De uitkomst komt uit de rekenkern van labelc.html zelf,
// die hier wordt opgehaald en uitgevoerd: zo kan de wegwijzer nooit iets anders zeggen dan Label C-kantoren.
(function (g) {
  const BASIS = g.WOO_BASIS || '../../';
  const LABEL = /label\s*-?\s*c\b|energielabel/i, KANTOOR = /kanto(or|ren)/i;
  const VERWIJST = /\b(deze|dit|die|genoemde|bovengenoemde)\s+(energielabel|label|verplichting|plicht|panden?|kanto|gebouwen|handhaving)/i;
  // Een vraag zonder eigen onderwerp hoort bij het onderwerp van het verzoek. Eén ander woord en hij doet niet mee.
  const ALGEMEEN = /^(de|het|een|en|of|van|voor|in|op|aan|met|tot|bij|te|is|zijn|er|die|dat|door|over|om|uit|per|alle|alles|uw|u|ook|eventuele|gemeente|gemeentelijke?|college|omgevingsdienst|intern|interne|beschikbare|gehanteerde|uitgevoerde|opgelegde|verstuurde|genomen|gehouden|ingestelde|lopende|bijbehorende|controles?|inspecties?|toezicht|waarschuwing(en)?|aanschrijving(en)?|sancties?|boetes?|dwangsom(men)?|lasten?|dwangsombesluiten|handhaving|handhavingsbesluiten|handhavingsbeleid|handhavingsstrategie|handhavingsacties|handhavingstrajecten|beleid|beleidsregels?|prioritering|prioriteiten|strategie|rapportages?|rapporten|managementinformatie|voortgang|uitvoering|resultaten|correspondentie|communicatie|e-?mails?|mails?|brieven|aantal|hoeveel|overzicht|lijst|stukken|documenten|gegevens|informatie|besluiten|worden|werden|opgelegd|uitgevoerd)$/;
  const SOORT = [
    ['contact', /correspondentie|e-?mails?\b|brie(f|ven)\b|communicatie|appberichten|whatsapp|notulen|gespreksverslag/i],
    ['rapport', /rapport|managementinformatie|voortgang|evaluatie/i],
    ['sanctie', /waarschuwing|aanschrijving|aangeschreven|sanctie|dwangsom|boete|handhavingsbesluit/i],
    ['controle', /controles?\b|inspectie|gecontroleerd|toezicht/i],
    ['beleid', /beleid|prioriter|prioriteit|strategie/i],
    ['niet', /niet\s+(aan\s+)?(\S+\s+){0,6}?voldoe|voldoe\w*\s+(\S+\s+){0,6}?niet|niet voldoen|zonder (geldig )?(energie)?label|geen (geldig )?(energie)?label|label (d|slechter)/i],
    ['labels', /(energie)?labels\b|labelklasse|labelverdeling/i],
    ['overzicht', /overzicht|lijst|panden|kantoorgebouwen|kantoren|hoeveel|aantal/i]
  ];
  const isThema = t => LABEL.test(t) && KANTOOR.test(t);
  function soort(zin, verzoek) {
    if (!isThema(verzoek)) return null;
    const w = zin.toLowerCase().replace(/[^\p{L}\s-]/gu, ' ').split(/\s+/).filter(Boolean);
    if (!(/label\s*-?\s*c\b/i.test(zin) || (/\blabels?\b/i.test(zin) && KANTOOR.test(zin)) || isThema(zin) || VERWIJST.test(zin) || w.every(x => ALGEMEEN.test(x)))) return null;
    const s = SOORT.find(([, re]) => re.test(zin));
    return s ? s[0] : null;
  }
  const vanaf = t => { const m = String(t).replace(/(wmo|maatschappelijke ondersteuning) 2015|(wet|besluit|regeling) inburgering 20(13|21)/gi, '').match(/\b(20[0-3]\d)\b/); return m ? m[1] + '-01-01' : ''; };

  let kern = null, lijst = null; const bak = new Map();
  async function laad() {
    const r = await fetch(BASIS + 'labelc.html'); if (!r.ok) throw Error('HTTP ' + r.status);
    const h = await r.text(), code = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(c => c.includes('root.LabelC ='));
    if (!code) throw Error('rekenkern niet gevonden');
    g.LC_DATA = 'https://josephinelinders.nl/bag-werkbank/lc/'; (0, eval)(code);
    return { L: g.LabelC, versie: (h.match(/VERSIE\s*=\s*['"]([^'"]+)/) || [])[1] || '' };
  }
  function haal(code) {
    if (!bak.has(code)) bak.set(code, (async () => {
      kern = kern || laad().catch(e => { kern = null; throw e; });
      const { L, versie } = await kern;
      lijst = lijst || L.gemeenten().catch(e => { lijst = null; throw e; });
      const gm = (await lijst).lijst.find(x => x.code === 'GM' + code); if (!gm) throw Error('gemeente onbekend');
      const res = await L.analyse(gm); if (!res.panden || res.labelsFout) throw Error('geen uitkomst');
      return tel(res, versie, L);
    })().catch(e => { bak.delete(code); throw e; }));
    return bak.get(code);
  }
  function tel(res, versie, L) {
    const c = {}, kl = {}; for (const p of res.panden) c[p.status] = (c[p.status] || 0) + 1;
    const n = k => c[k] || 0, plicht = res.panden.filter(p => ['voldoet', 'voldoet_niet', 'geen_label', 'label_onbekend', 'label_uiteen'].includes(p.status));
    for (const p of plicht) { const l = p.label ? (/^A/.test(p.label.dominant_label) ? 'A of beter' : p.label.dominant_label) : 'geen label'; kl[l] = (kl[l] || 0) + 1; }
    return { res, versie, L, plicht, kl, voldoet: n('voldoet'), dg: n('voldoet_niet'), geen: n('geen_label'), uiteen: n('label_uiteen'),
      onzeker: res.panden.filter(p => /^onzeker/.test(p.status)), nog: plicht.filter(p => ['voldoet_niet', 'geen_label', 'label_uiteen'].includes(p.status)) };
  }
  const keuze = (d, s) => s === 'niet' ? d.nog : s === 'labels' ? d.plicht : d.plicht.concat(d.onzeker);
  function csv(d, s) {
    const q = v => { const x = String(v ?? ''); return /[";\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const bron = `Josephine Linders, Open Data Atelier, josephinelinders.nl/labelc.html#${d.res.gm.code}, versie ${d.versie}`;
    return '\ufeff' + [['pand_id', 'adres', 'aantal_kantooradressen', 'bouwjaar', 'kantoor_m2_min', 'kantoor_m2_max', 'status', 'label_dominant', 'label_hoogste', 'label_laagste', 'stand_bag', 'stand_labels', 'bron'].join(';')]
      .concat(keuze(d, s).map(p => [p.id, p.adres, p.kvbo.length, p.bouwjaar, p.offMin, p.offMax, d.L.STATUS[p.status], p.label?.dominant_label, p.label?.hoogste_label, p.label?.laagste_label, d.res.peil, d.res.labelsPeil, bron].map(q).join(';'))).join('\n');
  }
  // Beleid: vaste zoekwoorden, en alleen titels over vergunningen, toezicht en handhaving in het omgevingsrecht.
  const OVER = /omgevingsrecht|omgevingswet|\bvth\b|vergunning|bouw|fysieke|bebouwde|uitvoerings- en handhavings/i, STUK = /beleid|strategie|programma|\bplan\b|handhavingsplan|kaders?\b|jaarverslag/i, NIET = /horeca|evenement|kinderopvang|alcohol|parkeer|bodem|asbest|aanwijzing|mandaat|glastuin|ontheffing|verleende|\d{4}-\d{5}/i;
  const past = t => OVER.test(t) && STUK.test(t) && !NIET.test(t);
  g.WOOL = { isThema, soort, vanaf, haal, keuze, csv, past };
})(typeof window === 'undefined' ? globalThis : window);
