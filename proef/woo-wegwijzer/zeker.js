// Begrijpt de pagina de hele vraag? Per vraag de woorden die ze niet kent, gegeven het antwoord dat ze koos.
// Een open cijfer staat er alleen als elk woord bekend is. Zo krijgt "de behandelduur van aanvragen" geen aantal aanvragen.
(function (g) {
  // woorden die niets veranderen aan waar de vraag over gaat
  const ALG = new RegExp('^(' + [
    'de|het|een|één|en|of|van|voor|in|op|aan|met|tot|bij|te|ter|ten|is|zijn|was|waren|er|die|dat|deze|dit|door|over|om|uit|per|naar|als|uw|u|ook|wat|welke|wie|waar|hoe|hoeveel|vaak|zich|hun|zij|ze|hij|dan|al|ieder|iedere|elk|elke|alle|beide|wel|en/of|onder|tussen|binnen|waarbij|haar|waarin|waarop|waarvoor|waaraan|waarvan|waaronder|daarbij|daarvan|daarvoor|daarnaast|inclusief|eventuele|evenals|alsmede',
    'aantal|aantallen|totaal|totale|totaalaantal|cijfers?|gegevens|informatie|overzicht\\w*|lijst|opgave|omvang|ontwikkeling|verloop|uitgesplitst|uitsplitsing|onderverdeeld|verdeeld|verdeling|gespecificeerd|ingedeeld|vermelding|gebied|wijze',
    'jaar|jaren|jaarlijks\\w*|maand\\w*|kwartaal|periode|sinds|vanaf|afgelopen|recente?|heden|huidige?|actuele?|nu|momenteel|stand|gemiddelde?|\\d[\\d-]*|januari|december',
    'gemeente|gemeenten|gemeentelijke?|binnen|bekend|bekende|beschikbare?|geregistreerde?|registraties?|interne?|gehanteerde?|geldende?|verschillende|diverse|andere?|overige|soort|soorten|type|types|typen|vorm|vormen|categorie|categorieën',
    'heeft|hebben|had|hadden|wordt|worden|werd|werden|geworden|kan|kunnen|krijgt|krijgen|kregen|kreeg|gekregen|ontvangt|ontvangen|ontvingen|ontving|maakt|maken|maakten|gemaakt|staat|staan|betreft|betreffende|betrekking|genomen|gedaan|uitgevoerde?|vastgelegde?|opgenomen|gebruikt|gebruik|daadwerkelijk|unieke|meer|minder|minstens|verstrekte?|verbonden|gesteld|naar|aanleiding|hiervan|grond|wet|volgens|kader|percentages?|aandeel|procent|waarover|daarop|toepassing|wettelijke?|zover|beschikbaar|verklaard|houdt|geeft|nemen|ligt|liggen|grondslag|meest|voorkomende|onderwerpen|omgaat|gebruiken|worden|hoeverre|geleverde|ingezette|mogelijkheden|eigen|tijdens|gevraagde|daarvan|externe?|bijbehorende|relevante|gevolgd|bestuurlijke|wegens|veel|vervolgens|geheel|gedeeltelijk|deels|sprake|geleid|gehad|waarmee|mogelijke|eventueel|binnengekomen|aangebracht|oorspronkelijke|vereiste|eerste|onterecht|maximale|leveren|geleverd|afgesloten|ingekochte|gericht|rondom|tevens|zoals|samen|bepaald|opgesteld|opgestelde|beschrijven|bevatten|gevoerd|verstrekken|hanteert|zijnde|wat'
  ].join('|') + ')$', 'i');
  // waar het onderwerp over gaat
  const OND = {
    vg: /vergunning|aanvra(ag|gen)|omgevingswet/i, wmo: /\bpgb|\bwmo|woningaanpassing|huishoudelijk|scootmobiel|rolstoel|beschermd|dagbesteding|hulpmiddel|maatschappelijke|ondersteuning|cli[eë]nt|inwoner|mensen|personen|maatwerk|voorziening|zorg|hulp/i,
    schuld: /schuld|inwoner|huishoud|mensen|personen|hulp/i, bijstand: /bijstand|participatiewet|uitkering|inwoner|huishoud|mensen|personen/i,
    jz: /jeugd|jongere|ondersteuning|traject|kinderen|cli[eë]nt|hulp|zorg/i, ib: /inburger|2021|inwoner|mensen|personen|statushouder|nieuwkomer/i, lc: /label|energie|kanto|pand|gebouw|verplichting|plicht/i
  };
  const TIJD = 'tijd|termijn';
  // wat het gekozen antwoord wél dekt; alleen antwoorden met een open cijfer
  const CIJFER = {
    'vg.aanvragen': /ingediend|aangevraagd|activiteit|bouw|sloop|gebruikswijzig|uitbreiding|kap(pen)?$/i, 'vg.adres': /ingediend|adres|locatie/i,
    'vg.overzicht': /ingediend|besluit|datum|adres|locatie|activiteit|status|beslissing|verleend|geweigerd|afgegeven/i,
    'vg.verleend': /verleen|toegekend|afgegeven|activiteit|bouw|sloop|kap/i, 'vg.geweigerd': /geweiger|weiger|afgewezen|afwijz|activiteit|kap|bouw|sloop/i, 'vg.besluiten': /verleen|geweiger|afgewezen|toegekend|besluit|activiteit/i,
    'vg.redenen': /waarom|reden|grond|weiger|afgewezen|afwijz/i, 'vg.buiten': /waarom|buiten|behandeling|reden/i, 'vg.ingetrokken': /ingetrokken|intrek|aanvrager|gewijzigd|later|verleende/i,
    'vg.verlengd': /beslis|termijn|verleng|verdaag/i, 'vg.aanvulling': /aanvullende|aanvrager|opgevraagd|gevraagd|aangevuld|aangehouden|opgeschort|moment|behandeling|tijdelijk|stukken/i, 'vg.leges': /leges|behandelen/i,
    'wmo.aantal': /gebruik/i, 'wmo.vorm': /huishoud|begeleiding|dagbesteding|hulpmiddel|rolstoel|scootmobiel|vervoer|woningaanpassing|woonvoorziening|beschermd|wonen|opvang|gebruik/i, 'wmo.leeftijd': /leeftijd|ouder|jonger|categorie|groep/i,
    'wmo.kosten': /verhouding|kosten|uitgaven|lasten|budget|bedrag|begro|besteed|gemaakt|financi/i, 'wmo.reden': /waarom|reden|be[eë]indig|stopgezet|gestopt|stop/i, 'wmo.stroom': /instroom|uitstroom|nieuwe|gestart|be[eë]indig|gestopt/i,
    'wmo.aanvraag': /aanvra|aangevraagd|melding|gemeld|toegekend|toegewezen|afgewezen|toekenning/i, 'wmo.pgb': /pgb|persoonsgebonden|budget|natura/i, 'wmo.bijdrage': /eigen|bijdrage|abonnement/i,
    'schuld.aantal': /problemati|omvang|geregistreerd/i, 'schuld.eiser': /schuldeiser|problemati/i, 'schuld.wie': /leeftijd|kenmerk|jongeren|ouderen|problemati/i,
    'bijstand.aantal': /gebruik/i, 'bijstand.leefvorm': /leefvorm|alleenstaand|gezin|paren|ouder/i, 'bijstand.traject': /re-?integratie|traject|voorziening|loonkostensubsid|beschut|werk|jobcoach|scholing|participatie|deelne/i,
    'bijstand.kosten': /rijk|kosten|uitgaven|lasten|budget|bedrag|buig|tekort|overschot|resulta|opzichte|financi/i, 'bijstand.rekosten': /kosten|uitgaven|budget|re-?integratie|traject|voorziening|scholing|werk|begeleiding/i,
    'jz.aantal': /gebruik/i, 'jz.vorm': /gebruik|specialis|verblijf|ambulant|pleeg|gezins|bescherm|reclass|gesloten/i, 'jz.verwijzer': /verwij|verwezen|huisarts|medisch|specialist|jeugdarts|gecertificeerde|instelling|rechter/i, 'jz.stroom': /gestart|begonnen|start|nieuw|be[eë]indig|gestopt|afgesloten|instroom|uitstroom/i, 'jz.gemkosten': /kosten|uitgaven/i,
    'jz.kosten': /verhouding|gerealiseerd|werkelijk|kosten|uitgaven|lasten|budget|bedrag|begro|besteed|gemaakt|financi/i,
    'jz.reden': /onderbrek|waarom|reden|voortijdig|be[eë]indig|afgesloten|gestopt|traject/i, 'jz.herhaald': /^na$|be[eë]indig|herhaald|opnieuw|beroep|eerder|traject|terug/i, 'jz.duur': /duur|lang|traject|doorloop|tijd/i,
    'ib.instroom': /gestart|start|instroom|plichtig|aangemeld|traject|nieuwe/i, 'ib.route': /route|leerroute|z-route|b1|onderwijs|zelfredzaam|plichtig|traject/i, 'ib.lopend': /leerroute|route|traject|bezig|volgen|volgt|lopend|plichtig|actief|moment|nog/i, 'ib.afgerond': /afgerond|voldaan|geslaagd|diploma|succesvol|traject|voltooid/i, 'ib.termijn': /termijn|overschr|tijdig|drie|plichtig/i,
    'lc.overzicht': /vallen|valt|adres|oppervlakte|moeten|voldoen/i, 'lc.labels': /verdeling|geregistreerd|voldoen|voldoet/i, 'lc.niet': /niet|voldoen|voldoet|geen|nog|zonder|aantoonbaar/i
  };
  // woorden uit de werkpraktijk die een vraag naar een stuk of een intern gegeven begrijpelijk maken
  const WERK = /waarom|gunning|offerte|meting|stopzet|opschort|consulent|fraude|misbruik|prestati|beoordeelt|beschikbaarheid|continu[iï]teit|verantwoordelijk|onderbrek|intensiteit|zwaarte|beschikking|veiligheid|stroomde|corporatie|zorgverzekeraar|energielever|waterbedrij|benaderd|aanvrager|declar|gecorrigeerd|kalenderjaar|meerdere|^keren$|^nieuwe?$|aanbied|aanbested|contract|overeenkomst|opgelegd|\blast(en)?$|ingediend|klant|tekortkoming|visie|bepalen|passend|toegang|toelat|gesprek|opvolging|waarschuwing|aanschrijving|prioriter|gemiddeld|jongeren|leeftijd|bewind|ontheffing|vrijstelling|uitval|participat|bureau|beperk|afspra|samenwerk|partij|instantie|organisatie|afdeling|medewerker|personeel|formatie|capaciteit|werkvoorraad|achterstand|rapport|evaluati|onderzoek|analyse|verslag|notiti|nota|memo|stuk|document|brie|plan|beleid|regel|verordening|criteri|instructie|protocol|proces|procedure|werkwijze|richtlijn|kader|advie|beoordel|onderbouw|motiv|afweg|besluit|beslis|toeken|toegekend|afgewezen|afwijz|weiger|verleen|voorwaard|voorschrift|wijzig|intrek|ingetrokken|bezwa|beroep|klacht|rechtbank|state|uitspra|uitkomst|gegrond|ongegrond|ontvankelijk|herzien|controle|inspectie|toezicht|handhav|overtred|dwangsom|bestuursdwang|boete|maatregel|sanctie|terugvorder|teruggevorderd|afwijking|geconstateerd|situatie|zonder|doorloop|behandel|wacht|termijn|tijd|duur|langer|lopend|afgehandeld|afhandel|voortgang|fase|status|moment|reden|oorza|kosten|uitgaven|budget|bedrag|leges|tarie|terugbetaald|rekening|financi|risico|overschr|kwaliteit|tevreden|ervaring|knelpunt|raad|college|bestuur|ge[iï]nformeerd|voorlicht|contact|e-?mail|correspond|dienstverlening|uitvoer|ontvangst|datum|start|gestart|einde|be[eë]indig|afgerond|voortijdig|succesvol|resulta|effect|preventie|signal|aanmeld|gemeld|melding|instroom|uitstroom|traject|begeleid|werk|opleiding|inkomen|regeling|minima|armoede|criteria|recht|niet|jaarlijks|activiteit|type|bouw|locatie|adres/i;
  // Kernwoorden: elk zegt waar een vraag echt om draait. Een antwoord zonder cijfer moet ze allemaal dekken.
  const KERN = {
    klacht: /klacht/i, bezwaar: /bezwa|ontvankelijk|gegrond/i, beroep: /beroeps|\bberoep\b|rechtbank/i, wacht: /^wacht|wachttijd|wachtlijst/i, duur: /doorloop|duur\b|^tijd$|tijdsduur|termijn/i,
    geld: /kosten|uitgaven|budget|bedrag|^betaald|uitbetaal|^betaling(en)?$|declar|leges/i, aanbieder: /aanbied|contract|inkoop|aanbested/i, overgang: /overgedragen|overdracht|gewisseld|overgestapt|onderbrek/i,
    reden: /^reden|oorza|waarom/i, advies: /advie(s|zen)/i, toezicht: /toezicht|controle|inspectie/i, sanctie: /boete|sanctie|dwangsom|terugvorder|teruggevorderd|waarschuwing/i,
    kwaliteit: /kwaliteit|veiligheid|tekortkoming|tekortschiet|calamiteit|incident/i, melding: /melding|gemeld|signal|hulpvra/i, aanvraag: /aanvra|beschikking|toegekend|toeken|afgewezen|afwijz/i,
    uitkomst: /uitkomst|afgerond|succesvol|voortijdig/i, personeel: /personeel|formatie|\bfte\b|ziekteverzuim|vacature/i, afspraak: /afspra|samenwerk|convenant/i, ervaring: /tevreden|ervaring/i,
    stroom: /instroom|uitstroom|gestart|be[eë]indig/i, verwijzing: /verwij|verwezen/i, wijziging: /wijzig|ingetrokken|intrek/i, privacy: /datalek|privacy|persoonsgegevens/i
  };
  const STUK = new Set(['rapport', 'evaluatie', 'contact', 'regel', 'regels', 'ervaring', 'beleid', 'werkwijze', 'maatregel', 'afweging', 'toezicht', 'samenwerking', 'overleg', 'memo', 'ambtadvies', 'voorstel', 'verantwoording', 'prestatie', 'contractstuk', 'stukken', 'leerlingen', 'gebouwstuk', 'raming', 'projectstuk', 'raadstuk', 'voorlichting', 'motivering', 'uitspraak', 'adviezen', 'bijzonder', 'onbekend']);
  const DEKT = {
    aanbieder: 'aanbieder geld afspraak kwaliteit toezicht sanctie|', contract: 'aanbieder geld afspraak kwaliteit|', wacht: 'wacht duur aanvraag melding stroom', bezwaar: 'aanbieder bezwaar beroep klacht aanvraag uitkomst reden wijziging', beroep: 'bezwaar beroep aanvraag uitkomst',
    uitvoering: 'geld personeel', aanvraag: 'aanvraag melding stroom reden wijziging uitkomst', signaal: 'melding', uitkomst: 'uitkomst stroom reden', bewind: 'melding', bedrag: 'geld aanvraag', kosten: 'geld', controle: 'melding toezicht sanctie reden geld aanvraag stroom uitkomst wijziging kwaliteit', sanctie: 'sanctie toezicht',
    stroom: 'stroom reden uitkomst aanvraag', ontheffing: 'aanvraag reden', bijzonder: 'geld aanvraag', wie: '', eiser: '', duur: 'duur', termijn: 'duur uitkomst',
    toegang: 'melding aanvraag reden', klacht: 'klacht bezwaar beroep aanbieder reden kwaliteit', kwaliteit: 'melding kwaliteit toezicht aanbieder', declaratie: 'geld aanbieder aanvraag', overdracht: 'overgang aanbieder', peraanbieder: 'aanbieder', zwaarte: '', tegelijk: '', meermaals: 'stroom',
    over: 'duur aanvraag', doorloop: 'duur aanvraag', voortgang: 'aanvraag', voorwaarden: 'aanvraag', gewijzigd: 'wijziging aanvraag', vertraging: 'reden duur aanvraag', lopend: 'aanvraag', ontvangst: 'aanvraag', tussentijds: 'wijziging aanvraag', overtreding: 'toezicht sanctie aanvraag stroom', dwangsom: 'sanctie aanvraag', tarief: 'geld aanvraag', legestel: 'geld aanvraag'
  };
  const ANDERS = { 'vg.controle': 'toezicht sanctie aanvraag uitkomst', 'bijstand.bijzonder': 'geld aanvraag', 'wmo.aanvraag': 'aanvraag melding stroom reden wijziging uitkomst' };
  // "|" achteraan: het antwoord gaat over lijsten en stukken, niet over een telling van cliënten
  const TELT = /\b(aantal|hoeveel)\s+(\w+\s+)?(cli[eë]nten|jeugdigen|jongeren|kinderen|inwoners|mensen|personen|trajecten|klachten|uitkeringen)\b/i;
  function kern(zin, om, th) {
    if (STUK.has(th) && !ANDERS[om + '.' + th]) return [];
    const d = ANDERS[om + '.' + th] ?? DEKT[th]; if (d == null) return [];
    const set = new Set(d.replace('|', '').split(' ')), over = los(zin.replace(/betaald(e)? (werk|baan)/gi, 'werk')).filter(w => Object.entries(KERN).some(([k, re]) => re.test(w)) && !Object.entries(KERN).some(([k, re]) => set.has(k) && re.test(w)));
    if (d.endsWith('|') && TELT.test(zin)) over.push('aantal');
    // "afspraken over wachttijden": bij afspraken en contracten mag het onderwerp ervan alles zijn
    return set.has('afspraak') && /^(\W*(de|alle|een)\s+)?(\S+\s+)?(afspra|contract|overeenkomst)/i.test(zin) ? [] : over;
  }
  const los = t => { const s = t.replace(/persoonsgebonden budget(ten)?/gi, 'pgb'); return woorden(s); };
  const woorden = s => [...new Set(s.replace(/[“”"'‘’()]/g, ' ').replace(/[^\p{L}\d\s/-]/gu, ' ').split(/\s+/).filter(w => w.length > 1))];
  // onbekende woorden: bij een open cijfer telt elk woord, bij de rest alleen of de vraag grotendeels is begrepen
  // één soort bouwwerk of activiteit beperkt de vraag; een opsomming van soorten vraagt om de uitsplitsing die de pagina geeft
  const ACT = /bouw|sloop|slopen|gebruikswijz|uitbreiding|^kap(pen)?$/i, lijst = z => /activiteit|\btypen?\b|soort/i.test(z) || los(z).filter(w => ACT.test(w)).length > 1;
  function toets(zin, om, th, cijfer) {
    const w = los(zin).filter(x => !ALG.test(x)), dek = cijfer ? CIJFER[om + '.' + th] : WERK;
    if (cijfer && !dek) return { ok: false, vreemd: [] };
    const ond = cijfer ? [OND[om]] : Object.values(OND), smal = cijfer && om === 'vg' && !lijst(zin), vreemd = w.filter(x => (smal && ACT.test(x) && !/vergunning/i.test(x)) || !ond.some(o => o && o.test(x)) && !dek.test(x) && !(om === 'lc' && /^c$/i.test(x)));
    const buiten = cijfer ? [] : kern(zin, om, th);
    if (buiten.length) return { ok: false, vreemd: buiten, kern: true };
    // stukken: de helft bekend is genoeg. Andere antwoorden: hooguit een kwart onbekend.
    return { ok: cijfer ? !vreemd.length : !vreemd.length || vreemd.length <= w.length / (STUK.has(th) ? 2 : 4), vreemd };
  }
  // een los cijfer van Indicatoren: de vraag mag niets noemen dat niet in de naam of uitleg van het cijfer staat
  const kaart = (zin, tekst) => { const t = tekst.toLowerCase(), v = los(zin).filter(x => !ALG.test(x) && !t.includes(x.toLowerCase().replace(/(en|e|s)$/, '').replace(/(.)\1$/, '$1')) && !/^(inwoners?|personen|mensen|huishoudens)$/i.test(x)); return { ok: !v.length, vreemd: v }; };
  g.WOOK = { toets, kaart, CIJFER };
})(typeof window === 'undefined' ? globalThis : window);
