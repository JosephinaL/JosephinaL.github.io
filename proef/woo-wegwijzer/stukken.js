// Eerst de aard van de vraag: vraagt iemand een cijfer of een stuk? Het woord dat vooraan staat beslist.
// "De maatregelen om wachttijden te beperken" vraagt een stuk, "het aantal opgelegde maatregelen" een cijfer.
(function (g) {
  const CIJFER = /\b(aantal(len)?|hoeveel|hoe vaak|hoe lang|percentages?|aandeel|gemiddelde?|doorlooptijd(en)?|wachttijd(en)?|uitgaven|kosten|lasten|bedrag(en)?|budget(ten)?|financi[eë]le resultaten|omvang|gegevens over|\w*verdeling|cijfers|totale|ontwikkeling van (het|de|deze) (aantal|uitgaven|kosten|gebruik|cli))/i;
  const STUK = /werkwijze|(wijze|manier) waarop|\bhoe (de gemeente|het college|wordt|worden|er)\b|criteria|criterium|richtlijn|instructie|protocol|procedure|werkproces|afwegingskader|beoordelingskader|handreiking|maatregelen|aanpak|afweging|overweging|motivering|onderbouwing|tekortkoming|misstand|knelpunt|afspraken|samenwerking|convenant|beleid|\bnota|visie|uitgangspunten|\w*plan(nen)?\b|stukken|documenten|rapport|evaluatie|onderzoek|analyse|resultaten|notulen|verslag|notitie|presentatie|agenda|besluitvorming|contract|overeenkomst|adviezen|memo|\bbrie(f|ven)\b|presentatie|raadsbrie|informatiebrie|risico|toezicht|controleert|bewaakt|controles?\b.*kwaliteit|kwaliteitscontrole/i;
  const plek = (re, z) => { const m = z.match(re); return m ? m.index : 1e9; };
  const aard = z => { const c = plek(CIJFER, z), s = plek(STUK, z); return c === 1e9 && s === 1e9 ? '' : c <= s ? 'cijfer' : 'stuk'; };
  const SOORT = [
    ['samenwerking', /afspra(ak|ken)\w* (over|rond|voor) (de )?samenwerking|samenwerkingsafspra|afspra(ak|ken)\b.*\b(met|tussen)\b.*(school|scholen|huisarts|politie|corporatie|partner|zorgverzekeraar|ggd)/i],
    ['raadstuk', /(raad|gemeenteraad|college)\b.*(ge[iï]nformeerd|inlicht|bericht)|raads(informatie)?brie|raadsvoorstel/i],
    ['voorlichting', /(inwoners|burgers|cli[eë]nten|mensen)\b.*ge[iï]nformeerd|voorlichting|communicatie (met|aan|richting|naar) (de )?(inwoners|burgers)/i],
    ['afweging', /afweging|overweging|motivering|onderbouwing|besluitvorming|(bestuurlijke|onderliggende) (besluit|advie)/i],
    ['toezicht', /tekortkoming|misstand|toezicht|kwaliteitscontrole|kwaliteit.*(controleert|gecontroleerd|bewaakt|toetst|getoetst)|(controleert|bewaakt).*kwaliteit/i],
    ['werkwijze', /werkwijze|(wijze|manier) waarop|\bhoe (de gemeente|het college|wordt|worden|er)\b|criteria|criterium|richtlijn|instructie|protocol|procedure|werkproces|afwegingskader|beoordelingskader|handreiking/i],
    ['samenwerking', /samenwerking|convenant/i],
    ['beleid', /beleidskader|beleidsnota|beleidsplan|beleidsdocument|beleidsstuk|uitvoeringsplan|uitvoeringsprogramma|\bnota('?s)?\b|visie|uitgangspunten|plan van aanpak|\bbeleid\b/i],
    ['maatregel', /maatregelen|aanpak|verbeterplan/i]
  ];
  // geeft het soort stuk, of niets als het een cijfervraag is of een stuk waar de onderwerpen zelf al een antwoord voor hebben
  function soort(z) {
    if (aard(z) !== 'stuk' || /e-?mails?\b|correspondentie|whatsapp|appberichten/i.test(z)) return null;
    if (/^\W*((welke|de|alle|het)\s+)?(\S+\s+)?\w*maatregelen\b/i.test(z)) return 'maatregel';
    if (/rapportage|\brapport|evaluatie|onderzoek(en|srapport\w*|sresultaten)?\b|analyse/i.test(z) && !/tekortkoming|kwaliteitscontrole|(raad|gemeenteraad)\b.*ge[iï]nformeerd/i.test(z)) return null;
    const s = SOORT.find(([, re]) => re.test(z)); return s ? s[0] : null;
  }
  // Vraagt iemand om een bepaalde vorm van stuk (verslag, memo, advies, contract), dan beslist die vorm, niet het onderwerp van de zin.
  // Alleen het begin telt: tot het woord dat zegt waar het stuk over gaat.
  const kop = z => z.split(/\b(waarin|waaruit|waarmee|waarover|over|die|dat|rond|rondom|inzake)\b/i)[0];
  const DOC = /^\W*((welke|de|het|alle|een|eventuele|beschikbare|interne|overige|relevante)\s+)*(documenten|documentatie|stukken)\b/i;
  const VORM = [
    ['samenwerking', k => /^\W*(\S+\s+){0,2}(samenwerkings|bestuurs|intentie)overeenkomst(en)?\b/i.test(k)],
    ['overleg', k => /notulen|gespreksverslag|\bagenda('?s)?\b|verslag(en)? van .*(overleg|gesprek|vergadering|bijeenkomst|avond)/i.test(k)],
    ['memo', k => /\bmemo('?s|randum|randa)?\b|\bnotities?\b|\bpresentaties?\b/i.test(k)],
    ['voorstel', k => /college(voorstel|besluit)/i.test(k)],
    ['ambtadvies', k => /^\W*((welke|de|het|alle|een|eventuele)\s+)*(onderliggende\s+)?(ambtelijke|interne)\s+advie(s|zen)\b/i.test(k) || /^\W*(\S+\s+){0,2}advie(s|zen) aan (het college|de wethouder|b en w|b&w)/i.test(k)],
    ['verantwoording', (k, z) => /^\W*(\S+\s+){0,2}(jaarstukken|jaarrekening(en)?)\b(?!.*(stichting|vereniging|aanbieder|\bb\.?v\b))/i.test(z) || /^\W*(\S+\s+){0,2}(accountantsverslag|verslag van de accountant)\b/i.test(z) || DOC.test(z) && /verantwoording (aflegt|aflegde|af te leggen)|verantwoordt/i.test(z)],
    ['prestatie', (k, z) => /beoordeling(en)?\b.*(prestatie|aanbieder)/i.test(k) || DOC.test(z) && /prestaties van .*aanbieders/i.test(z)],
    ['contractstuk', (k, z) => /^\W*((welke|de|het|alle|een|eventuele|afgesloten|gesloten|ontvangen|ingediende|uitgebrachte)\s+)*(contract(en)?|(?!samenwerking|bestuurs|intentie)\w*overeenkomst(en)?|opdracht(verlening|bevestiging)?(?= aan )|aanbesteding\w*(documenten|stukken)|offertes?|bestek(ken)?|gunning|gunningsbesluit(en)?)\b/i.test(k) || DOC.test(z) && /\bgunning|aanbested|leveringsvoorwaarden|verantwoordelijkheden tussen .*aanbieder|inschrijvers|inschrijvingen|meerwerk|contractwijziging|opdrachtnemer|afspraken over (de )?(tarie|prijs|prijzen)/i.test(z)],
    ['werkwijze', k => /^\W*(\S+\s+){0,3}(werkinstructies?|procesbeschrijving(en)?|werkprocessen)\b/i.test(k)],
    ['maatregel', (k, z) => DOC.test(z) && /waarin (de )?(\S+ )?\w*maatregelen\b/i.test(z)],
    ['afweging', (k, z) => DOC.test(z) && /onderbouwd|onderbouwing|(financi[eë]le )?gevolgen van (de )?(\S+ )?(beleid|wijziging)/i.test(z)]
  ];
  const vorm = z => aard(z) === 'cijfer' ? null : (VORM.find(([, f]) => f(kop(z), z)) || [null])[0];
  // Vormen die pas tellen als het verzoek niet over een uitgewerkt onderwerp gaat: daar hebben rapporten en plannen al een eigen antwoord.
  const start = w => new RegExp('^\\W*(\\S+\\s+){0,4}(' + w + ')', 'i');
  const TELT = /^\W*((het|de|een|totale?|jaarlijkse?)\s+)*(aantal|hoeveel|hoe vaak|percentage|aandeel|gemiddelde?|omvang|kosten|uitgaven|bedrag(en)?|wat (kost|heeft))\b/i;
  const BOUW = /asbest|technische staat|achterstallig onderhoud|onderhoudsstaat|bouwkundig|binnenklimaat|ventilatie|energieprestatie|installaties|constructie|vochtproblemen|brandveiligheid|fundering|bouwtechnisch/i, RAP = '\\w*rapport(en|ages?)?\\b|\\w*onderzoek(en)?\\b|\\w*evaluaties?\\b|\\w*stud(ie|ies)\\b|\\w*analyses?\\b|\\w*prognoses?\\b|\\w*metingen\\b|\\w*controles\\b|advie(s|zen)\\b';
  const RUIM = [
    ['leerlingen', (k, z) => /prognose/i.test(k) && /leerling/i.test(z)],
    ['gebouwstuk', (k, z) => start('\\w*onderhoudsplan(nen)?\\b|mjop').test(k) || start(RAP + '|\\w*inspecties?\\b|keuring(en)?\\b').test(k) && BOUW.test(z)],
    ['raming', k => start('\\w*raming(en)?\\b|(project|bouw)begroting(en)?\\b|\\w*kostenbegroting(en)?\\b|business ?cases?\\b|financi[eë]le onderbouwing(en)?\\b').test(k)],
    ['projectstuk', (k, z) => start('projectplan(nen)?\\b|(project)?planning\\b|plattegrond(en)?\\b|programma(\'?s)? van eisen|haalbaarheids\\w+|locatie(onderzoek|studie)\\w*|draaiboek(en)?\\b|(bouw)?tekening(en)?\\b|bouwtekening(en)?\\b|ontwerpen\\b|(schets|voorlopig|definitief) ?ontwerp').test(k) || DOC.test(z) && /vertraging|projectplanning|voortgang van (het|de) project/i.test(z)],
    ['beleid', k => start('(meerjaren|huisvestings|gebieds|master|beheer|uitvoerings)\\w*plan(nen)?\\b|\\w*beleidsnota(\'?s)?\\b|\\w*visies?\\b').test(k)],
    ['rapport', k => start(RAP).test(k)],
    ['raadstuk', k => start('raads(voorstel|besluit|brief|informatiebrief)\\w*').test(k)],
    ['stukken', (k, z) => DOC.test(z) && !soort(z) || start('(?!bestemmings|omgevings|beleids|gemeente)\\w+plan(nen)?\\b').test(k)]
  ];
  const ruim = z => TELT.test(z) || /e-?mails?\b|correspondentie|whatsapp|appberichten/i.test(z) ? null : (RUIM.find(([, f]) => f(z.split(/\b(waarin|waaruit|waarmee|waarover|over|die|dat|naar)\b/i)[0], z)) || [null])[0];
  const SCHOOL = /school|onderwijs/i;
  // begint de vraag met een stuk van welke soort ook, dan ligt het antwoord in een dossier en niet in een cijfer
  const isStuk = z => aard(z) !== 'cijfer' && (DOC.test(z) || /^\W*(\S+\s+){0,3}(verslag(en)?|rapport(en|ages?)?|\w*rapport(en|ages?)|advie(s|zen)|evaluaties?|notities?|memo('?s)?|presentaties?)\b/i.test(kop(z)));
  const PBO = '<p class="k">Staan er persoonlijke beleidsopvattingen in, dan gelden aparte regels (artikel 5.2 van de Woo). Leg het stuk eerst voor aan de jurist.</p>';
  const ROUTE = {
    leerlingen: ['openbaar', 'DUO publiceert een prognose van het aantal leerlingen per school.'],
    gebouwstuk: ['dossier', 'Rapporten en plannen over een gebouw liggen bij wie het gebouw beheert.'],
    raming: ['dossier', 'Ramingen en begrotingen van een project liggen in het projectdossier.'],
    projectstuk: ['dossier', 'Er wordt gevraagd naar stukken van een project. Die liggen in het projectdossier.'],
    rapport: ['dossier', 'Interne stukken staan niet in open data. Wat naar de raad ging, is wel openbaar.'],
    overleg: ['dossier', 'Er wordt gevraagd naar verslagen van overleg. Die staan niet in open data.'],
    memo: ['dossier', 'Er wordt gevraagd naar interne notities. Die staan niet in open data.'],
    ambtadvies: ['dossier', 'Ambtelijke adviezen zijn interne stukken. Ze zijn niet vanzelf openbaar.'],
    voorstel: ['dossier', 'Een voorstel aan het college is niet vanzelf openbaar. De besluitenlijst van het college wel.'],
    verantwoording: ['openbaar', 'De gemeente legt verantwoording af in stukken aan de raad. Die zijn openbaar.'],
    prestatie: ['dossier', 'Hoe een aanbieder presteert, staat in het dossier van contractbeheer.'],
    contractstuk: ['dossier', 'Er wordt gevraagd naar contracten of stukken van een aanbesteding. Die liggen in het inkoopdossier.'],
    stukken: ['dossier', 'Er wordt gevraagd naar stukken. Die staan niet in open data.'],
    raadstuk: ['openbaar', 'Wat naar de raad is gestuurd, is openbaar, tenzij er geheimhouding op ligt.'],
    beleid: ['openbaar', 'Vastgesteld beleid hoort gepubliceerd te zijn. Concepten en interne versies niet.'],
    voorlichting: ['openbaar', 'Voorlichting aan inwoners is bedoeld om openbaar te zijn.'],
    werkwijze: ['dossier', 'Er wordt gevraagd hoe de gemeente werkt. Dat staat in stukken, niet in cijfers.'],
    afweging: ['dossier', 'Er wordt gevraagd naar afwegingen. Die staan in voorstellen aan college en raad.'],
    toezicht: ['dossier', 'Er wordt gevraagd naar toezicht op de kwaliteit. Dat staat in stukken, niet in cijfers.'],
    samenwerking: ['dossier', 'Er wordt gevraagd naar afspraken. Die staan in stukken, niet in cijfers.'],
    maatregel: ['dossier', 'Er wordt gevraagd wat de gemeente deed. Dat staat in stukken, niet in cijfers.']
  };
  // zoekwoorden voor de raadsstukken: onderwerp plus het woord dat de vraag het best typeert
  function zoek(s, zin, kw) {
    const z = zin.replace(/persoonsgebonden budget(ten)?/gi, 'pgb');
    const bij = /wachttijd|wachtlijst|niet tijdig/i.test(z) ? 'wachttijden' : s !== 'raadstuk' && /kosten|budget|overschrijding|financi[eë]le risico/i.test(z) ? 'kosten' : { beleid: 'beleidsplan', toezicht: 'toezicht', samenwerking: 'samenwerking', afweging: 'raadsvoorstel', raadstuk: /raads(voorstel|besluit)/i.test(z) ? 'raadsvoorstel' : 'raadsinformatiebrief', voorstel: 'collegevoorstel', ambtadvies: 'collegevoorstel', verantwoording: 'jaarstukken', contractstuk: 'aanbesteding' }[s] || '';
    return (kw + ' ' + bij).trim();
  }
  const metRegels = new Set(['werkwijze', 'beleid']);
  // regelingen over organisatie horen niet bij een vraag naar criteria of beleid
  const NIET = /aanwijzing|mandaat|adviesraad|cli[eë]ntenraad|machtiging|volmacht|delegatie|gemeenschappelijke regeling/i;
  function antwoord(v, H) {
    const { A, E, g, raadl, dat, tender, ilink } = H, s = v.st, p = [], rg = v.rg && v.rg.filter(x => !NIET.test(x.t));
    const regels = () => v.bezig ? '<p class="k">Regels zoeken bij overheid.nl…</p>' : rg && rg.length ? '<p>De vastgestelde regels zijn al openbaar:</p>' + rg.slice(0, v.rgt.length > 1 ? 6 : 3).map(x => `<p>${A(x.u, x.t)} <span class="k">sinds ${dat(x.d)}</span></p>`).join('') : v.fout ? '<p class="k">overheid.nl gaf geen antwoord. Zoek de regels op lokaleregelgeving.overheid.nl.</p>' : v.rg ? `<p class="k">Geen vastgestelde regels gevonden met "${E(v.rgt.join('" of "'))}" in de titel.</p>` : '';
    const school = SCHOOL.test(v.s + ' ' + (v.ond || []).join(' ')), scholen = school ? `<p class="k">Bouwjaar, energielabel en leerlingen per schoolgebouw zijn wel open: ${A(ilink('schoolgebouwen.html'), 'Schoolgebouwen per gemeente' + (g ? ', ' + g : ''))}.</p>` : '';
    if (s === 'leerlingen') p.push(`<p>Dit is voor een groot deel al openbaar. DUO publiceert de verwachte aantallen leerlingen per school. Je vindt ze in ${A(ilink('schoolgebouwen.html'), 'Schoolgebouwen per gemeente' + (g ? ', ' + g : ''))} en ${A(ilink('onderwijs.html'), 'Basisonderwijs per buurt' + (g ? ', ' + g : ''))}.</p>`, '<p>Liet de gemeente een eigen prognose maken, bijvoorbeeld voor het huisvestingsplan? Vraag die op bij de vakafdeling.</p>', raadl(v));
    else if (s === 'gebouwstuk') p.push('<p>Geen antwoord in open bronnen. Zulke rapporten en plannen liggen bij wie het gebouw beheert. Is dat de gemeente, vraag ze dan op bij vastgoedbeheer.</p>', school ? '<p>Bij een schoolgebouw is dat vaak het schoolbestuur. Dat regelt het onderhoud, de gemeente nieuwbouw en uitbreiding. Soms zijn er andere afspraken gemaakt. Heeft de gemeente een rapport niet, zeg dat dan en verwijs naar het schoolbestuur.</p>' : '', raadl(v), scholen);
    else if (s === 'raming') p.push('<p>Geen antwoord in open bronnen. Vroeg het college geld aan de raad, dan staat het totaalbedrag in dat voorstel. Dat is al openbaar. De raming zelf ligt in het projectdossier.</p>', raadl(v), '<p class="k">Loopt de aanbesteding nog, dan kan een raming de gemeente geld kosten als bedrijven haar kennen. Leg haar eerst voor aan de jurist.</p>');
    else if (s === 'projectstuk') p.push('<p>Geen antwoord in open bronnen. Stukken van een project liggen in het projectdossier. Ging een stuk als bijlage naar de raad, dan is het al openbaar.</p>', raadl(v), '<p class="k">Loopt er nog een aanbesteding of onderhandeling, leg de stukken dan eerst voor aan de jurist.</p>');
    else if (s === 'rapport') p.push(`<p>Kijk eerst wat al naar de raad is gestuurd, ook van de rekenkamer; dat is al openbaar. De rest ligt ${/project/i.test(v.s) ? 'in het projectdossier' : 'bij de vakafdeling'}.</p>`, raadl(v), scholen);
    else if (s === 'overleg' || s === 'memo') p.push(`<p>Geen antwoord in open bronnen. ${s === 'memo' ? (/presentatie/i.test(v.s) ? 'Zulke presentaties' : 'Memo\'s en notities') : 'Verslagen van overleg'} zijn interne stukken. Ging een stuk als bijlage naar de raad, dan is het al openbaar.</p>`, raadl(v), PBO, '<p class="k">Haal namen en gegevens van inwoners eruit voordat je iets verstrekt.</p>');
    else if (s === 'ambtadvies') p.push('<p>Geen antwoord in open bronnen. Een ambtelijk advies hoort bij een voorstel aan het college en is niet vanzelf openbaar. Het voorstel aan de raad is dat wel.</p>', raadl(v), PBO);
    else if (s === 'voorstel') p.push('<p>Kijk eerst in de besluitenlijst van het college op de website van de gemeente; die is openbaar. Sommige gemeenten plaatsen het voorstel erbij, andere niet.</p>', raadl(v), '<p>Staat het voorstel er niet bij, vraag het dan op bij het bestuurssecretariaat.</p>', PBO);
    else if (s === 'verantwoording') p.push('<p>Dit is al openbaar. De gemeente legt elk jaar verantwoording af in de jaarstukken, en tussendoor in voortgangsrapportages aan de raad. Geef de links door.</p>', raadl(v), '<p class="k">Verantwoording aan het Rijk of een toezichthouder staat daar niet altijd in. Vraag de verzoeker of die ook bedoeld is.</p>');
    else if (s === 'prestatie') p.push('<p>Geen antwoord in open bronnen. Contractbeheer houdt bij hoe een aanbieder presteert, in het dossier per aanbieder.</p>', '<p class="k">Een beoordeling raakt het belang van dat bedrijf. Leg haar eerst voor aan de jurist.</p>');
    else if (s === 'contractstuk') p.push(/huur|koop|pacht/i.test(v.s) ? '<p>Geen antwoord in open bronnen. Huurcontracten en koopcontracten liggen bij vastgoed en grondzaken.</p>' : '<p>Contracten en stukken van een aanbesteding liggen bij inkoop. Wat is aangekondigd en aan wie een opdracht is gegund, is al openbaar.</p>', v.kwd?.includes('jeugdhulp') ? '<p>Jeugdhulp wordt vaak samen met andere gemeenten ingekocht. Vraag dan ook bij die samenwerking na.</p>' : '', /huur|koop|pacht/i.test(v.s) ? '' : tender(), '<p class="k">Prijzen en werkwijze van een bedrijf kunnen vertrouwelijk zijn. Het bedrijf moet misschien eerst zijn mening kunnen geven. Leg dat voor aan de jurist.</p>');
    else if (s === 'stukken') p.push('<p>Kijk eerst wat al naar de raad is gestuurd; dat is al openbaar. De rest ligt bij de vakafdeling.</p>', raadl(v), PBO);
    else if (s === 'werkwijze') p.push(regels(), '<p>Werkinstructies, formats en procesbeschrijvingen zijn meestal niet gepubliceerd. Vraag ze op bij de vakafdeling. Staat de werkwijze nergens op papier, dan hoeft de gemeente er geen stuk voor te maken; zeg dat dan.</p>');
    else if (s === 'voorlichting') p.push('<p>Kijk eerst wat al openbaar is: de website van de gemeente, folders en berichten in huis-aan-huisbladen. Verwijs naar de precieze pagina.</p>', '<p>Een communicatieplan of standaardbrief is meestal niet gepubliceerd. Vraag die op bij de vakafdeling of bij communicatie.</p>');
    else if (s === 'beleid') p.push(regels(), '<p>Beleidsnota\'s en plannen die de raad vaststelde, staan bij de raadsstukken. Voor uitvoeringsplannen vraag je de vakafdeling.</p>', raadl(v));
    else if (s === 'raadstuk') p.push('<p>Deze stukken zijn al openbaar, tenzij er geheimhouding op ligt. Geef de links door; dat is genoeg.</p>', raadl(v), '<p class="k">Stukken die alleen naar het college gingen, staan hier niet altijd bij. Vraag die op bij het bestuurssecretariaat.</p>');
    else if (s === 'afweging') p.push('<p>Begin bij de voorstellen aan de raad: daarin staan de keuze en de argumenten. Die zijn al openbaar.</p>', raadl(v), '<p>Collegevoorstellen en ambtelijke adviezen liggen in het dossier. Voor persoonlijke beleidsopvattingen in interne stukken gelden aparte regels; leg die voor aan de jurist.</p>');
    else if (s === 'toezicht') p.push('<p>Vraag de toezichtrapporten, het toezichtkader en het jaarverslag op bij de toezichthouder. Dat kan een eigen team zijn, of een andere organisatie zoals de GGD.</p>', raadl(v), '<p class="k">Een rapport over één aanbieder raakt het belang van dat bedrijf. Leg het eerst voor aan de jurist.</p>');
    else if (s === 'samenwerking') p.push('<p>Geen antwoord in open bronnen. Samenwerkingsafspraken en convenanten liggen bij de vakafdeling. Doen meer partijen mee, dan moeten die misschien eerst hun mening kunnen geven.</p>', raadl(v));
    else p.push('<p>Geen cijfer, maar stukken: besluiten, plannen of brieven waarin staat wat de gemeente deed. Kijk eerst wat naar de raad ging; dat is al openbaar.</p>', raadl(v), '<p>De rest ligt bij de vakafdeling.</p>');
    return p.join('');
  }
  g.WOOB = { aard, soort, vorm, ruim, isStuk, ROUTE, zoek, metRegels, antwoord };
})(typeof window === 'undefined' ? globalThis : window);
