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
  const DOC = 'het systeem voor documentbeheer', MAP = 'de gedeelde map van de afdeling', ZAAK = 'het zaaksysteem', COL = 'het systeem voor college- en raadsvoorstellen', DOS = 'het dossier per aanbieder bij contractbeheer', MAPC = 'de gedeelde map van contractbeheer', MAPK = 'de gedeelde map van de klachtencoördinator';
  // [patroon, waar, wie (A = de afdeling van het onderwerp), zoekwoorden]; de eerste regel die past, geldt
  const FYS = o => o.includes('vg') || o.includes('lc');
  const PROJ = 'het projectdossier', GEB = 'het gebouwdossier bij vastgoedbeheer';
  const eerste = (z, l, rest) => { const r = l.filter(([re]) => re.test(z)).map(x => x[1]).slice(0, 2); return r.length ? r : rest; };
  const R = [
    [(z, o, v) => v.st === 'gebouwstuk' && /besluitvorming|nieuwbouw|project/i.test(z), [PROJ, GEB], 'de projectleider, vastgoedbeheer', ['technisch advies', 'bouwkundig rapport']],
    [(z, o, v) => v.st === 'gebouwstuk', [GEB, DOC], 'vastgoedbeheer', v => eerste(v.s, [[/mjop|onderhoudsplan/i, 'meerjarenonderhoudsplan'], [/mjop/i, 'MJOP'], [/inspectie/i, 'inspectierapport'], [/asbest/i, 'asbest'], [/vocht/i, 'vocht'], [/achterstallig/i, 'achterstallig onderhoud'], [/binnenklimaat|ventilatie/i, 'binnenklimaat'], [/ventilatie/i, 'ventilatie'], [/energieprestatie/i, 'energieprestatie'], [/technische staat/i, 'conditiemeting']], ['bouwkundig rapport'])],
    [(z, o, v) => v.st === 'raming', [PROJ, COL], 'de projectleider en de adviseur financiën', v => eerste(v.s, [[/investering/i, 'investeringsraming'], [/kosten/i, 'kostenbegroting']], ['raming', 'krediet'])],
    [(z, o, v) => v.st === 'projectstuk', [PROJ, DOC], 'de projectleider en A', v => eerste(v.s, [[/projectplan(nen)?\b/i, 'projectplan'], [/van eisen/i, 'programma van eisen'], [/haalbaarheid/i, 'haalbaarheidsstudie'], [/locatie/i, 'locatieonderzoek'], [/draaiboek/i, 'draaiboek'], [/tekening/i, 'bouwtekening'], [/vertraging/i, 'vertraging'], [/overschrijding/i, 'budgetoverschrijding']], ['project'])],
    [(z, o, v) => /project/i.test(z) && (v.st === 'overleg' && !/contract|bestuurlijk/i.test(z) || v.st === 'rapport' && /rapportage|evaluatie/i.test(z)), [PROJ, DOC], 'de projectleider en A', v => v.st === 'overleg' ? ['projectoverleg', 'verslag'] : /evaluatie/i.test(v.s) ? ['projectevaluatie', 'evaluatie'] : ['voortgangsrapportage']],
    [(z, o, v) => !o.length && v.st === 'rapport' && /inspectie|controles|metingen/i.test(z), ['het beheer- of toezichtdossier', DOC], 'de beheerder of de toezichthouder', []],
    [(z, o, v) => v.st === 'stukken' && /bestuurlijk/i.test(z), [COL, DOC], 'het bestuurssecretariaat en A', ['risico']],
    [(z, o, v) => v.st === 'beleid' || v.st === 'maatregel' && !o.length, [COL, DOC, MAP], 'de beleidsmedewerker van A', []],
    [(z, o, v) => v.st === 'overleg' && /contract|aanbieder/i.test(z), [DOS, MAPC], 'contractbeheer', ['gespreksverslag', 'contractgesprek']],
    [(z, o, v) => v.st === 'overleg' && /bestuurlijk|college|wethouder/i.test(z), [COL, DOC, 'de agenda en stukken van de wethouder'], 'het bestuurssecretariaat en A', ['verslag', 'bestuurlijk overleg']],
    [(z, o, v) => v.st === 'prestatie', [DOS, 'het inkoopdossier'], 'contractbeheer', ['beoordeling', 'prestatie', 'aanbieder']],
    [(z, o, v) => v.st === 'contractstuk' && /aanbested|\bgunning|offerte|bestek|inschrijv/i.test(z), ['het inkoopdossier', 'het systeem voor digitaal aanbesteden'], 'inkoop', ['aanbesteding', 'gunning']],
    [(z, o, v) => v.st === 'voorstel' || v.st === 'ambtadvies', [COL, 'de stukken achter het voorstel, in ' + DOC], 'het bestuurssecretariaat en A', v => v.st === 'voorstel' ? ['collegevoorstel'] : ['collegevoorstel', 'ambtelijk advies']],
    [z => /verbetermaatregel|verbeterplan/i.test(z) && /toezicht|klacht|aanbieder/i.test(z), [DOS, DOC], 'contractbeheer, de toezichthouder en A', ['verbeterplan', 'verbetermaatregel']],
    [z => /verbetermaatregel|verbeterplan/i.test(z), [DOC, MAP], 'de beleidsmedewerker van A', ['verbeterplan', 'verbetermaatregel']],
    [z => /evaluatie/i.test(z) && /klacht/i.test(z), [DOC, MAPK], 'de klachtencoördinator', ['evaluatie', 'klachtenprocedure']],
    [z => /klacht/i.test(z) && /structure|aanbieder/i.test(z) && !/aantal|hoeveel/i.test(z), ['de registratie van klachten', DOS], 'de klachtencoördinator en contractbeheer', ['klacht', 'aanbieder']],
    [z => /rapport/i.test(z) && /aan (het college|de (gemeente)?raad)\b.*(aangeboden|gestuurd|verzonden|voorgelegd)/i.test(z), [COL, DOC], 'het bestuurssecretariaat, en de griffie voor stukken aan de raad', ['voortgangsrapportage']],
    [z => /rapport|onderzoek/i.test(z) && /kwaliteit van de (geleverde|ingekochte)/i.test(z), ['de dossiers van de toezichthouder', DOS, DOC], 'de toezichthouder, contractbeheer en A', ['kwaliteitsonderzoek', 'toezicht']],
    [(z, o, v) => v.st === 'overleg' || /notulen|verslag(en)? van (de |het |alle )?(overleg|gesprek|vergadering|bijeenkomst)|gespreksverslag|\bagenda/i.test(z), [DOC, MAP, 'de mailbox van wie het overleg voorbereidt'], 'A', ['verslag', 'overleg']],
    [(z, o, v) => v.st === 'memo' || /\bmemo|\bnotities?\b/i.test(z), [DOC, MAP, 'de mailboxen van de betrokken medewerkers'], 'A en het bestuurssecretariaat', ['memo', 'notitie']],
    [z => /(ver|aan)koop|huur|pacht|grondexploitatie/i.test(z) && /overeenkomst|contract|akte/i.test(z), ['het register van contracten', 'het dossier van het gebouw of de grond'], 'de afdeling vastgoed en grondzaken', v => [/huur/i.test(v.s) ? 'huurovereenkomst' : /pacht/i.test(v.s) ? 'pachtovereenkomst' : 'koopovereenkomst']],
    [z => /rekenkamer/i.test(z), ['de raadsstukken, want zo\'n rapport gaat naar de raad', COL], 'de griffie', ['rekenkamer']],
    [z => /correspondentie|e-?mails?\b|\bbrie(f|ven)\b|appberichten|whatsapp|chatbericht/i.test(z), ['het zaaksysteem of het postregister', 'de mailboxen van de betrokken medewerkers', 'zakelijke chatberichten'], 'A, en informatiebeheer voor het zoeken in mailboxen', []],
    [z => /klacht/i.test(z) && /bezwa/i.test(z), ['het zaaksysteem, bij de bezwaren', 'de registratie van klachten'], 'juridische zaken en de klachtencoördinator', ['bezwaar', 'klacht']],
    [z => /klacht/i.test(z), ['de registratie van klachten, vaak een onderdeel van het zaaksysteem'], 'de klachtencoördinator', ['klacht']],
    [(z, o, v) => /beroep|rechtbank|raad van state|rechter/i.test(z) || v.th === 'uitspraak' || v.th === 'beroep', ['het zaaksysteem, bij bezwaar en beroep', 'de procesdossiers van juridische zaken'], 'juridische zaken', ['beroep', 'uitspraak']],
    [z => /bezwa(ar|ren)/i.test(z), ['het zaaksysteem, bij de bezwaren'], 'juridische zaken of de secretaris van de bezwaarcommissie', ['bezwaar', 'beslissing op bezwaar']],
    [(z, o) => FYS(o) && /advie|motive|onderbouwing|beoordeling en|afwijkingen van het omgevingsplan/i.test(z) && !/criteria|instructie|procesbeschrijving|rapport/i.test(z), ['het zaaksysteem of het vergunningensysteem, bij elke aanvraag'], 'A', ['het zaaknummer', 'het adres']],
    [z => /onderbouwing.*tarie|tarie.*onderbouwing/i.test(z), ['het inkoopdossier', COL], 'inkoop en A', ['tarief', 'kostprijs']],
    [(z, o, v) => !FYS(o) && (v.st === 'toezicht' || v.th === 'kwaliteit' || /contractcontrole|kwaliteitscontrole|kwaliteitsonderzoek|tekortkoming|tekortschiet|prestaties van aanbieders|kwaliteit van de (dienstverlening|geleverde).*aanbieder/i.test(z)), ['het dossier per aanbieder bij contractbeheer', 'de dossiers van de toezichthouder'], 'contractbeheer en de toezichthouder', ['toezicht', 'kwaliteitscontrole']],
    [(z, o, v) => v.st === 'contractstuk' || !/bestuursovereenkomst|intentieovereenkomst/i.test(z) && /contracten\b|contract\b|overeenkomst|aanbested/i.test(z), ['het register van contracten', 'het inkoopdossier'], 'inkoop of contractbeheer', ['contract', 'overeenkomst']],
    [z => /convenant|bestuursovereenkomst|intentieovereenkomst|samenwerking|(afspraken|afspraak).*(met|tussen)\b/i.test(z) && !/rapport|knelpunt|evaluatie/i.test(z), ['het register van contracten', DOC], 'A en juridische zaken', ['convenant', 'samenwerkingsovereenkomst']],
    [(z, o, v) => v.st === 'afweging' || v.st === 'raadstuk' || /advie(s|zen) (aan|voor) (het college|de raad|de wethouder|b en w|b&w)/i.test(z) || /collegebesluit|bestuurlijke (besluit|afweging)/i.test(z), [COL, 'de stukken achter het voorstel, in ' + DOC], 'het bestuurssecretariaat, en de griffie voor stukken aan de raad', ['collegevoorstel', 'raadsvoorstel']],
    [(z, o, v) => (v.st === 'werkwijze' || /werkinstructie|procesbeschrijving|criteria|werkwijze|wijze waarop/i.test(z)) && !/rapportage|evaluatie/i.test(z), [DOC, 'het intranet of het handboek van de afdeling'], 'A', ['werkinstructie', 'procesbeschrijving']],
    [z => /cli[eë]ntervaring|tevredenheid|ervaringen van/i.test(z), [DOC + ', bij het onderzoek', MAP], 'de beleidsmedewerker van A', ['ervaringsonderzoek', 'tevredenheid']],
    [z => /budget|financi|kosten\b|uitgaven|leges/i.test(z) && !/evaluatie/i.test(z) && (/rapport|prognose|document|overzicht/i.test(z) || !/maatregel/i.test(z)), ['de tussentijdse financiële rapportages', DOC], 'de controller of adviseur financiën, en A', ['bestuursrapportage', 'prognose']],
    [z => /evaluatie|onderzoek|analyse|effectiviteit/i.test(z), [DOC, MAP, COL], 'de beleidsmedewerker van A', ['evaluatie', 'onderzoek']],
    [(z, o, v) => /rapportage|management|knelpunt|signalen/i.test(z), [DOC, MAP], 'het hoofd van A', ['managementrapportage', 'voortgang']],
    [(z, o, v) => v.th === 'rapport' || /rapport|advie|analyse/i.test(z), [DOC, MAP, COL], 'de beleidsmedewerker van A', ['rapport', 'advies']],
    [(z, o, v) => v.st === 'maatregel' || v.st === 'beleid' || v.th === 'beleid' || /beleid|maatregel/i.test(z), [COL, DOC], 'de beleidsmedewerker van A', []],
    [(z, o, v) => v.st === 'stukken', [DOC, MAP], 'A', []]
  ];
  // woorden uit de vraag zelf die het zoeken preciezer maken
  const EIGEN = /wachtlijst|wachttijd|evenementenvergunning|overlast|parkeren|hondenbeleid|kapvergunning|subsidie|vroegsignalering|preventie|niet-gebruik|huishoudelijke hulp|beschermd wonen|persoonsgebonden budget|\bpgb\b|re-integratie\w*|achterstanden?|werkvoorraad|leges|verblijf|keukentafelgesprek|brede intake|diftar|budgetoverschrijding|omgevingsplan|energielabel|prioritering|betalingsachterstand/gi;
  // noemt de vraag geen bekend onderwerp, dan zoek je op de laatste twee lange woorden
  const VUL = /^(besproken|financi[eë]le|onderbouwing\w*|beoordeling|selectie|eisen|overtollige|energiebesparende|gemotiveerd|opgesteld|opgestelde|liggen|grondslag|voorafgaand|beschreven|aangevraagd|bestuurlijke|verdeling|noodzakelijke|toekomstige|geconstateerde|bestaande|reeds|uitgevoerde|lopende|afgeronde|geplande|tijdens|tegen|keuze|afzonderlijke|mogelijkheden|mogelijkheid|aanwezigheid|verbeteren|andere|waaronder|behoefte|ontvangen|vastgelegd|vastgesteld\w*|genomen|deze|vormen|zodat|onderliggende|ambtelijke|technische|bouwkundige|beschikking|inclusief|programma\w*|projecten|aangeboden|gemeenteraad|collegeleden|aanvullende|mogen|kwaliteit|verslagen|memo\w*|offertes?|overeenkomst\w*|offerte|prioritering|wijzigingen|welke|gemeente\w*|beschikbare?|interne?|externe?|nieuwe|oude|alle|tussen|rapport\w*|evaluaties?|onderzoek\w*|documenten|stukken|besluitvorming|werkwijze|maatregelen|afweging\w*|burgemeester|wethouder|college|notulen|verslag\w*|adviezen|advies|klachten|contract\w*|overleg\w*|correspondentie|appberichten|berichten|wordt|onderbouwd|waarin|waarover|collegevoorstel\w*|gesprek\w*|jaarstukken|bijeenkomsten|staat|presentaties?|geregistreerde|gehanteerde|verlenen|uitvoering|resultaten|binnen|worden|hebben|afspraken)$/i;
  // liefst uit het deel na "over" of "waarin", want daar staat waar het stuk over gaat
  const lang = z => (((z.split(/\b(?:waarin|waaruit|waarover|over|rond|rondom|naar)\b/i).slice(1).join(' ').match(/[a-zà-ÿ-]{5,}/gi) || []).filter(w => !VUL.test(w)).length ? z.split(/\b(?:waarin|waaruit|waarover|over|rond|rondom|naar)\b/i).slice(1).join(' ') : z).match(/[a-zà-ÿ-]{5,}/gi) || []).filter(w => !VUL.test(w) && !/-$/.test(w)).slice(0, 2).map(w => w.toLowerCase());
  const BREED = /correspondentie|e-?mails?\b|\bbrie(f|ven)\b|appberichten|whatsapp|\bmemo|\bnotities?\b|verslag(en)? van|notulen|documenten|stukken|rapport|advie|presentatie/i;
  const GAAT = [[/wijziging\w* in (het|de)\b.*(beleid|uitgangspunten)|beleidswijziging/i, 'beleidswijziging'], [/uitgangspunten/i, 'uitgangspunten'], [/eigen kracht/i, 'eigen kracht'], [/sociale? netwerk/i, 'sociaal netwerk'], [/werkwijze/i, 'werkwijze'], [/tekortkoming/i, 'tekortkoming'], [/tarie/i, 'tarief'], [/contractu|contracten|contract\b/i, 'contract'], [/toezichthouder/i, 'toezichthouder'], [/kwaliteit/i, 'kwaliteit'], [/veiligheid/i, 'veiligheid'],
    [/budgetoverschrijding/i, 'budgetoverschrijding'], [/risico/i, 'risico'], [/financi[eë]le ontwikkeling|financi[eë]le gevolgen/i, 'financiën'], [/besparing|bezuinig/i, 'besparing'], [/cli[eë]ntervaring|klantonderzoek|ervaringen/i, 'cliëntervaring'], [/signalen/i, 'signalen'], [/toegankelijkheid/i, 'toegankelijkheid'], [/betaalbaarheid/i, 'betaalbaarheid'], [/huishoudelijke ondersteuning/i, 'huishoudelijke hulp'], [/dagbesteding/i, 'dagbesteding'], [/begeleiding/i, 'begeleiding'], [/stopzet|opschort/i, 'stopzetting'], [/handhaving/i, 'handhaving'], [/omgevingsdienst/i, 'omgevingsdienst']];
  function vind(v) {
    const o = v.kwd ? v.kwd.map(k => VAN[k]).filter(Boolean) : v.delen ? v.delen.map(d => d.om) : v.om ? [v.om] : v.th ? ['lc'] : [];
    for (const [k, x] of [['schuld', /schuldhulp/i], ['bijstand', /bijstand/i], ['jz', /jeugdhulp|jeugdwet/i], ['wmo', /\bwmo\b/i], ['ib', /inburgering/i], ['vg', /omgevingsvergunning/i]]) if (x.test(v.s) && !o.includes(k)) o.push(k);
    const r = R.find(([t]) => t(v.s, o, v)); if (!r) return null;
    const afd = o.length ? [...new Set(o.map(k => OM[k][1]))].join(/ en /.test(r[2]) ? ', ' : ' en ') : 'de vakafdeling';
    const wie = r[2].replace(/\bA\b/, r[2].startsWith('A') || r[2].includes(' A') ? afd : 'A');
    const vast = typeof r[3] === 'function' ? r[3](v) : r[3];
    const eigen = [...new Set((v.s.match(EIGEN) || []).map(x => x.toLowerCase().replace('persoonsgebonden budget', 'pgb').replace(/^achterstand$/, 'achterstanden')))].slice(0, 2);
    // bij berichten, memo's en verslagen is het onderwerp alleen te ruim: voeg toe waar het stuk over gaat
    if (BREED.test(v.s)) for (const [re, w] of GAAT) if (re.test(v.s) && !eigen.includes(w) && !vast.includes(w) && eigen.length < 4) eigen.push(w);
    // geen uitgewerkt onderwerp: het onderwerp van het verzoek, plus waar deze vraag over gaat
    const ond = o.length ? [] : v.ond?.length ? v.ond : v.kern ? [v.kern] : [], stam = w => w.slice(0, 5);
    if (!o.length) eigen.push(...lang(v.s).filter(w => ![...ond, ...eigen, ...vast].some(x => stam(x) === stam(w))).slice(0, Math.max(0, 2 - eigen.length)));
    const op = [...new Set([...o.map(k => OM[k][0]), ...ond, ...eigen, ...vast])];
    const extra = /informatiebeheer/.test(wie) ? [[/contract|tarie|aanbieder/i, 'contractbeheer'], [/toezichthouder/i, 'de toezichthouder'], [/aannemer|architect|project/i, 'de projectleider'], [/college|wethouder|burgemeester/i, 'het bestuurssecretariaat']].filter(([re]) => re.test(v.s)).map(x => x[1]) : [];
    const school = v.st === 'gebouwstuk' && /school|onderwijs/i.test(v.s + ' ' + ond.join(' '));
    return { waar: [...r[1].map(x => x === DOS && !o.length ? 'het contractdossier, bij contractbeheer' : x), ...(school ? ['het archief van het schoolbestuur'] : [])], wie: school ? r[2] + ' en het schoolbestuur' : extra.length ? wie.replace(', en informatiebeheer', ', ' + extra.join(', ') + ', en informatiebeheer') : wie, op: vast[0] === 'het zaaknummer' ? vast : op };
  }
  g.WOOP = { vind };
})(typeof window === 'undefined' ? globalThis : window);
