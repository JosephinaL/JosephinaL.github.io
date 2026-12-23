// Per vraag naar stukken: waar ze waarschijnlijk liggen, wie je het vraagt en waarop je zoekt.
// Soorten systemen, geen merknamen; ze volgen de GEMMA van de VNG (zaakregistratie, documentbeheer, contractbeheer, bestuur en raadsinformatie).
// Elke gemeente richt dit anders in, dus het blijft een verwachting. WOOP.vind(v, onderwerpen) geeft { waar: [], wie, op: [] } of null.
(function (g) {
  const OM = {
    wmo: ['Wmo', 'de afdeling Wmo'], jz: ['jeugdhulp', 'de afdeling jeugd'], schuld: ['schuldhulpverlening', 'de afdeling schuldhulpverlening'], bijstand: ['bijstand', 'de afdeling werk en inkomen'],
    ib: ['inburgering', 'de afdeling die inburgering uitvoert'], vg: ['omgevingsvergunning', 'de afdeling vergunningen'], lc: ['energielabel C', 'toezicht en handhaving']
  };
  // zoekwoorden van de stukken in WOOB, terug naar het onderwerp
  const VAN = { 'energielabel C kantoren': 'lc', inburgering: 'ib', jeugdhulp: 'jz', omgevingsvergunningen: 'vg', Wmo: 'wmo', schuldhulpverlening: 'schuld', bijstand: 'bijstand' };
  const DOC = 'het systeem voor documentbeheer', MAP = 'de gedeelde map van de afdeling', ZAAK = 'het zaaksysteem', COL = 'het systeem voor college- en raadsvoorstellen';
  // [patroon, waar, wie (A = de afdeling van het onderwerp), zoekwoorden]; de eerste regel die past, geldt
  const FYS = o => o.includes('vg') || o.includes('lc');
  const R = [
    [z => /notulen|verslag(en)? van (de |het |alle )?(overleg|gesprek|vergadering|bijeenkomst)|gespreksverslag|\bagenda/i.test(z), [DOC, MAP, 'de mailbox van wie het overleg voorbereidt'], 'A', ['verslag', 'overleg']],
    [z => /\bmemo/i.test(z), [DOC, MAP, 'de mailboxen van de betrokken medewerkers'], 'A en het bestuurssecretariaat', ['memo', 'notitie']],
    [z => /(ver|aan)koop|grondexploitatie/i.test(z) && /overeenkomst|contract|akte/i.test(z), ['het register van contracten', 'het dossier van het gebouw of de grond'], 'de afdeling vastgoed en grondzaken', ['koopovereenkomst']],
    [z => /rekenkamer/i.test(z), ['de raadsstukken, want zo\'n rapport gaat naar de raad', COL], 'de griffie', ['rekenkamer']],
    [z => /correspondentie|e-?mails?\b|\bbrie(f|ven)\b|appberichten|whatsapp|chatbericht/i.test(z), ['het zaaksysteem of het postregister', 'de mailboxen van de betrokken medewerkers', 'zakelijke chatberichten'], 'A, en informatiebeheer voor het zoeken in mailboxen', []],
    [z => /klacht/i.test(z) && /bezwa/i.test(z), ['het zaaksysteem, bij de bezwaren', 'de registratie van klachten'], 'juridische zaken en de klachtencoördinator', ['bezwaar', 'klacht']],
    [z => /klacht/i.test(z), ['de registratie van klachten, vaak een onderdeel van het zaaksysteem'], 'de klachtencoördinator', ['klacht']],
    [(z, o, v) => /beroep|rechtbank|raad van state|rechter/i.test(z) || v.th === 'uitspraak' || v.th === 'beroep', ['het zaaksysteem, bij bezwaar en beroep', 'de procesdossiers van juridische zaken'], 'juridische zaken', ['beroep', 'uitspraak']],
    [z => /bezwa(ar|ren)/i.test(z), ['het zaaksysteem, bij de bezwaren'], 'juridische zaken of de secretaris van de bezwaarcommissie', ['bezwaar', 'beslissing op bezwaar']],
    [(z, o) => FYS(o) && /advie|motive|onderbouwing|beoordeling en|afwijkingen van het omgevingsplan/i.test(z) && !/criteria|instructie|procesbeschrijving|rapport/i.test(z), ['het zaaksysteem of het vergunningensysteem, bij elke aanvraag'], 'A', ['het zaaknummer', 'het adres']],
    [z => /onderbouwing.*tarie|tarie.*onderbouwing/i.test(z), ['het inkoopdossier', COL], 'inkoop en A', ['tarief', 'kostprijs']],
    [(z, o, v) => !FYS(o) && (v.st === 'toezicht' || v.th === 'kwaliteit' || /contractcontrole|kwaliteitscontrole|kwaliteitsonderzoek|tekortkoming|tekortschiet|prestaties van aanbieders|kwaliteit van de (dienstverlening|geleverde).*aanbieder/i.test(z)), ['het dossier per aanbieder bij contractbeheer', 'de dossiers van de toezichthouder'], 'contractbeheer en de toezichthouder', ['toezicht', 'kwaliteitscontrole']],
    [z => /contracten\b|contract\b|overeenkomst|aanbested/i.test(z), ['het register van contracten', 'het inkoopdossier'], 'inkoop of contractbeheer', ['contract', 'overeenkomst']],
    [z => /convenant|samenwerking|(afspraken|afspraak).*(met|tussen)\b/i.test(z) && !/rapport|knelpunt|evaluatie/i.test(z), ['het register van contracten', DOC], 'A en juridische zaken', ['convenant', 'samenwerkingsovereenkomst']],
    [(z, o, v) => v.st === 'afweging' || v.st === 'raadstuk' || /advie(s|zen) (aan|voor) (het college|de raad|de wethouder|b en w|b&w)/i.test(z) || /collegebesluit|bestuurlijke (besluit|afweging)/i.test(z), [COL, 'de stukken achter het voorstel, in ' + DOC], 'het bestuurssecretariaat, en de griffie voor stukken aan de raad', ['collegevoorstel', 'raadsvoorstel']],
    [(z, o, v) => (v.st === 'werkwijze' || /werkinstructie|procesbeschrijving|criteria|werkwijze|wijze waarop/i.test(z)) && !/rapportage|evaluatie/i.test(z), [DOC, 'het intranet of het handboek van de afdeling'], 'A', ['werkinstructie', 'procesbeschrijving']],
    [z => /cli[eë]ntervaring|tevredenheid|ervaringen van/i.test(z), [DOC + ', bij het onderzoek', MAP], 'de beleidsmedewerker van A', ['ervaringsonderzoek', 'tevredenheid']],
    [z => /budget|financi|kosten\b|uitgaven|leges/i.test(z) && !/evaluatie/i.test(z) && (/rapport|prognose|document|overzicht/i.test(z) || !/maatregel/i.test(z)), ['de tussentijdse financiële rapportages', DOC], 'de controller of adviseur financiën, en A', ['bestuursrapportage', 'prognose']],
    [z => /evaluatie|onderzoek|analyse|effectiviteit/i.test(z), [DOC, MAP, COL], 'de beleidsmedewerker van A', ['evaluatie', 'onderzoek']],
    [(z, o, v) => /rapportage|management|knelpunt|signalen/i.test(z), [DOC, MAP], 'het hoofd van A', ['managementrapportage', 'voortgang']],
    [(z, o, v) => v.th === 'rapport' || /rapport|advie|analyse/i.test(z), [DOC, MAP, COL], 'de beleidsmedewerker van A', ['rapport', 'advies']],
    [(z, o, v) => v.st === 'maatregel' || v.st === 'beleid' || v.th === 'beleid' || /beleid|maatregel/i.test(z), [COL, DOC], 'de beleidsmedewerker van A', []]
  ];
  // woorden uit de vraag zelf die het zoeken preciezer maken
  const EIGEN = /wachtlijst|wachttijd|evenementenvergunning|overlast|parkeren|hondenbeleid|kapvergunning|subsidie|vroegsignalering|preventie|niet-gebruik|huishoudelijke hulp|beschermd wonen|persoonsgebonden budget|\bpgb\b|re-integratie\w*|achterstanden?|werkvoorraad|leges|verblijf|keukentafelgesprek|brede intake|diftar|budgetoverschrijding|omgevingsplan|energielabel|prioritering|betalingsachterstand/gi;
  // noemt de vraag geen bekend onderwerp, dan zoek je op de laatste twee lange woorden
  const VUL = /^(welke|gemeente\w*|beschikbare?|interne?|externe?|nieuwe|oude|alle|tussen|rapport\w*|evaluaties?|onderzoek\w*|documenten|stukken|besluitvorming|werkwijze|maatregelen|afweging\w*|burgemeester|wethouder|college|notulen|verslag\w*|adviezen|advies|klachten|contract\w*|overleg\w*|correspondentie|appberichten|berichten|geregistreerde|gehanteerde|verlenen|uitvoering|resultaten|binnen|worden|hebben|afspraken)$/i;
  const lang = z => (z.match(/[a-zà-ÿ-]{5,}/gi) || []).filter(w => !VUL.test(w)).slice(-2).map(w => w.toLowerCase());
  function vind(v) {
    const o = v.kwd ? v.kwd.map(k => VAN[k]).filter(Boolean) : v.delen ? v.delen.map(d => d.om) : v.om ? [v.om] : v.th ? ['lc'] : [];
    for (const [k, x] of [['schuld', /schuldhulp/i], ['bijstand', /bijstand/i], ['jz', /jeugdhulp|jeugdwet/i], ['wmo', /\bwmo\b/i], ['ib', /inburgering/i], ['vg', /omgevingsvergunning/i]]) if (x.test(v.s) && !o.includes(k)) o.push(k);
    const r = R.find(([t]) => t(v.s, o, v)); if (!r) return null;
    const afd = o.length ? [...new Set(o.map(k => OM[k][1]))].join(' en ') : 'de vakafdeling';
    const wie = r[2].replace(/\bA\b/, r[2].startsWith('A') || r[2].includes(' A') ? afd : 'A');
    const eigen = [...new Set((v.s.match(EIGEN) || []).map(x => x.toLowerCase().replace('persoonsgebonden budget', 'pgb').replace(/^achterstand$/, 'achterstanden')))].slice(0, 2);
    if (!o.length && !v.kern && !eigen.length) eigen.push(...lang(v.s));
    const op = [...new Set([...o.map(k => OM[k][0]), ...(o.length || !v.kern ? [] : [v.kern]), ...eigen, ...r[3]])];
    return { waar: r[1], wie, op: r[3][0] === 'het zaaknummer' ? r[3] : op };
  }
  g.WOOP = { vind };
})(typeof window === 'undefined' ? globalThis : window);
