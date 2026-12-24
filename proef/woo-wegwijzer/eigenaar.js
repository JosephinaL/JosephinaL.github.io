// Wie gaat er inhoudelijk over: de eigenaar van de gegevens of de stukken. Niet de beheerder van het systeem, en geen namen van mensen.
// Elke gemeente deelt haar afdelingen anders in, dus het is een verwachting. WOOE.vind([[tekst, gewicht], ...]) geeft [{ id, naam, rol }] of [].
(function (g) {
  // [id, naam, herkenning, steunend]; steunend = werkt mee aan andermans zaak en is alleen eigenaar als er niets anders past
  const D = [
    ['verg', 'vergunningen, toezicht en handhaving', /bouwoverlast|(?<!be|evenementen|parkeer|kap)vergunning|bouwwerk|bouwplan|bouwbesluit|handhav|dwangsom|brandveilig|brandrapport|sloop|geluid|akoesti|inspectie|gebruiksmelding|illega|constructie|kapvergunning/gi],
    ['ruimte', 'ruimtelijke ontwikkeling', /gebiedsontwikkel|ontwikkelvisie|principeverzoek|ruimtelijke onderbouwing|stedenbouw|bestemmingsplan|omgevingsplan|omgevingsvisie|herinricht|herontwikkel|landschapsontwerp|gebiedsvisie|bouwhoogte|schaduwstudie|locatiekeuze|locatieonderzoek|inpassing|nieuwbouw|planregels|projectontwikkel|ontwikkelaar/gi],
    ['wonen', 'wonen', /woonruimte|woningbouw|woningen|woningtoewijzing|sociale huur|huisvesting(?! van (scholen|onderwijs))|kamerverhuur|flexwoning|woonvisie|urgentie/gi],
    ['mob', 'verkeer en parkeren', /verkeer|parkeer|parkeren|slagb|zero-emissie|mobiliteit|fietspad|deelauto|laadpa|logistiek|naheffingsaansla/gi],
    ['bor', 'beheer openbare ruimte', /openbare ruimte|speeltui|speeltoestel|speelplaats|\bbo(om|men)\b|herplant|\bkap(pen|vergunning)|groenvoorziening|bestrating|lantaarn|straatverlichting|riool|riolering|afscheider|baggeren|fietsbrug|bruggen\b/gi],
    ['afval', 'afval en reiniging', /afval(?!lig)|diftar|ondergrondse container|kringloop|grondstoffen|milieustraat|reiniging/gi],
    ['oov', 'openbare orde en veiligheid', /openbare orde|demonstrat|protest|vuurwerk|\bbrand\b|ondermijn|misdrij|criminaliteit|overlast (in|op|van) |bibob|cameratoezicht|noodverordening|gebiedsverbod|brandincident|veiligheidsregio|\bpolitie|coffeeshop|alcoholwet|gedoog/gi],
    ['even', 'evenementen en horeca', /evenement|festival|kermis|horeca|terras|restaurant|caf[eé]\b|markt(kraam|plaats)|exploitatievergunning|slijterij/gi],
    ['sport', 'sport', /\bsport|zwembad|tennis|padel|squash|voetbal|gymzaal/gi],
    ['cultuur', 'cultuur en erfgoed', /monument|erfgoed|archeolog|restauratie|museum|theater|bibliotheek|cultuur/gi],
    ['samen', 'maatschappelijke ontwikkeling', /welzijn|buurthuis|wijkcentrum|opvanglocatie|asielzoeker|statushouder|dakloz|daklozen|maatschappelijke opvang/gi],
    ['ond', 'onderwijs', /onderwijs|\bscho(ol|len)|leerling|leerplicht|kinderopvang|stageplaats/gi],
    ['wmo', 'Wmo', /\bwmo\b|maatschappelijke ondersteuning|huishoudelijke hulp|beschermd wonen|dagbesteding|zorg en welzijn|zorgaanbieder/gi],
    ['jeugd', 'jeugd', /jeugd|pleegzorg|gecertificeerde instelling/gi],
    ['werk', 'werk en inkomen', /bijstand|participatiewet|re-?integratie|uitkering|minimabeleid|armoede|minimaregeling|bijzondere bijstand/gi],
    ['schuld', 'schuldhulpverlening', /schuldhulp|vroegsignalering|schuldsanering|problematische schulden/gi],
    ['inb', 'inburgering', /inburger/gi],
    ['vast', 'vastgoed en grondzaken', /huurovereenkomst|\bpacht|gronduitgifte|grondverkoop|grondposities|erfpacht|koopovereenkomst|anterieure|kadastra|gemeentelijk vastgoed|eigendom van de gemeente|verhuur/gi],
    ['duur', 'duurzaamheid', /warmtenet|energietransitie|duurzaam|verduurzam|aardgasvrij|windpark|windmolen|zonnepark|zonnepanelen|energielabel|klimaat/gi],
    ['milieu', 'milieu', /bodemverontreinig|\bpfas|luchtkwaliteit|stikstof|asbest|milieuvergunning|omgevingsdienst/gi],
    ['econ', 'economie', /bedrijventerrein|ondernemer|winkel|economisch|detailhandel|toerisme/gi],
    ['bag', 'basisregistraties (adressen en gebouwen)', /huisnummer|hernummer|\bBAG\b|basisregistratie/gi],
    ['bz', 'burgerzaken', /burgerzaken|paspoort|rijbewij|\bBRP\b|verkiezing|stembureau|naturalisatie/gi],
    ['bel', 'belastingen', /\bWOZ\b|onroerendezaakbelasting|\bOZB\b|toeristenbelasting|hondenbelasting|belastingaansla|kwijtschelding/gi],
    ['ict', 'informatievoorziening', /algoritme|kunstmatige intelligentie|\bAI\b|AI-|software|applicatie|datalek|cyber|informatiebeveiliging|ict-/gi],
    ['pers', 'personeelszaken', /personeel|ambtena(ar|ren) werken|formatie van|ziekteverzuim|\bsalaris|\binhu(ur|re)|functieschaal|sollicit|medewerkers van de afdeling|integriteitsonderzoek/gi],
    ['wagen', 'facilitaire zaken', /wagenpark|dienstauto|dienstvoertuig|voertuigen van de gemeente|kantoorinrichting|schoonmaakcontract/gi],
    ['bestuur', 'bestuurszaken en de griffie', /agenda van (de )?(burgemeester|wethouder)|declaraties? van (de )?(burgemeester|wethouder|bestuurder)|geheimhouding|raadsleden|burgemeester en wethouders persoonlijk/gi],
    ['ink', 'inkoop', /aanbested|\bgunning|\bcontract(en)?\b|offerte|raamovereenkomst|inkoop|inschrijver/gi, 1],
    ['fin', 'financiën', /factu|kostenonderbouwing|kosten voor|raming|begroting|jaarrekening|financi[eë]|vordering|openstaande|subsidie/gi, 1],
    ['jur', 'juridische zaken', /bezwaar|\b(hoger )?beroep\b(?! (op|doen|gedaan))|juridisch|rechtszaak|rechtbank|schadeclaim|zienswijze/gi, 1],
    ['com', 'communicatie', /perslijn|communicatieplan|journalist|persbericht|social media/gi, 1]
  ];
  const NAAM = Object.fromEntries(D.map(x => [x[0], x[1]]));
  // hoogstens drie: de eerste antwoordt mee, een tweede ook als die er bijna even vaak om draait, de rest hoort het
  function vind(teksten) {
    const p = D.map(([id, , re, steun]) => [id, teksten.reduce((s, [t, w]) => s + Math.min(6, (String(t || '').match(re) || []).length) * w, 0), !!steun]).filter(x => x[1] > 0);
    const hoofd = p.filter(x => !x[2]).sort((a, b) => b[1] - a[1]), steun = p.filter(x => x[2]).sort((a, b) => b[1] - a[1]);
    const l = hoofd.length ? hoofd : steun.splice(0, 1); if (!l.length) return [];
    const top = l[0][1], r = l.filter((x, i) => i < 3 && x[1] >= top / 4).map((x, i) => ({ id: x[0], naam: NAAM[x[0]], rol: i === 0 || i === 1 && x[1] >= top * .6 ? 'mee' : 'hoort' }));
    if (steun.length && r.length < 3 && steun[0][1] >= top / 3) r.push({ id: steun[0][0], naam: NAAM[steun[0][0]], rol: 'hoort' });
    return r;
  }
  // een losse vraag: het herkende onderwerp gaat voor, anders de woorden van de vraag, het kopje en de inleiding
  const OM = { wmo: 'wmo', jz: 'jeugd', schuld: 'schuld', bijstand: 'werk', ib: 'inb', vg: 'verg', lc: 'verg' }, KW = { Wmo: 'wmo', jeugdhulp: 'jeugd', schuldhulpverlening: 'schuld', bijstand: 'werk', inburgering: 'inb', omgevingsvergunningen: 'verg', 'energielabel C kantoren': 'verg' };
  const TH = [[/^Publieke dienst/, 'bz'], [/^Veiligheid|Huiselijk/, 'oov'], [/^Wonen/, 'wonen'], [/Jeugd|Jongeren/, 'jeugd'], [/^Werk|Schulden/, 'werk'], [/opvang/, 'samen'], [/Wmo/, 'wmo'], [/^Economie/, 'econ'], [/verkeer|Parkeren/, 'mob'], [/^Sport/, 'sport'], [/^Cultuur/, 'cultuur'], [/groen/i, 'bor'], [/nergie|Warmte|Utiliteit|lektriciteit/, 'duur'], [/^Inkoop/, 'ink']];
  function vraag(v, inleiding) {
    const vast = [...new Set((v.delen ? v.delen.map(d => OM[d.om]) : v.kwd && v.kwd.some(k => KW[k]) ? v.kwd.map(k => KW[k]) : [OM[v.om] || (v.th && !v.om ? 'verg' : '')]).filter(Boolean))];
    let los = vind([[v.s, 3], [v.kop, 2], [inleiding, 1]]);
    // niets in de woorden: het thema van het cijfer dat bij de vraag past
    const t = TH.find(([re]) => re.test(v.m?.[0]?.k.t || '')); if (!los.length && t) los = [{ id: t[1], naam: NAAM[t[1]], rol: 'mee' }];
    if (!vast.length) return los;
    const st = D.filter(x => x[3] && (String(v.s).match(x[2]) || []).length).map(x => ({ id: x[0], naam: x[1], rol: 'hoort' })).slice(0, 1);
    return [...vast.map(id => ({ id, naam: NAAM[id], rol: 'mee' })), ...st];
  }
  // een onderdeel van een verzoek over één zaak: noemt het zelf een ander vakgebied, dan dat; anders de eigenaar van de zaak
  function deel(tekst, zaak) {
    const steun = new Set(D.filter(x => x[3]).map(x => x[1])), l = vind([[tekst, 1]]), eigen = l.filter(x => !steun.has(x.naam));
    return eigen.length ? l : [...zaak.filter(x => x.rol === 'mee'), ...l.filter(x => !zaak.some(y => y.naam === x.naam)).map(x => ({ ...x, rol: 'hoort' }))];
  }
  g.WOOE = { vind, vraag, deel, NAAM };
})(typeof window === 'undefined' ? globalThis : window);
