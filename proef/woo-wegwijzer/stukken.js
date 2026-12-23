// Eerst de aard van de vraag: vraagt iemand een cijfer of een stuk? Het woord dat vooraan staat beslist.
// "De maatregelen om wachttijden te beperken" vraagt een stuk, "het aantal opgelegde maatregelen" een cijfer.
(function (g) {
  const CIJFER = /\b(aantal(len)?|hoeveel|hoe vaak|hoe lang|percentages?|aandeel|gemiddelde?|doorlooptijd(en)?|wachttijd(en)?|uitgaven|kosten|lasten|bedrag(en)?|budget(ten)?|financi[eë]le resultaten|omvang|gegevens over|\w*verdeling|cijfers|totale|ontwikkeling van (het|de|deze) (aantal|uitgaven|kosten|gebruik|cli))/i;
  const STUK = /werkwijze|(wijze|manier) waarop|\bhoe (de gemeente|het college|wordt|worden|er)\b|criteria|criterium|richtlijn|instructie|protocol|procedure|werkproces|afwegingskader|beoordelingskader|handreiking|maatregelen|aanpak|afweging|overweging|motivering|onderbouwing|tekortkoming|misstand|knelpunt|afspraken|samenwerking|convenant|beleid|\bnota|visie|uitgangspunten|\w*plan(nen)?\b|stukken|documenten|rapport|evaluatie|onderzoek|analyse|resultaten|notulen|verslag|besluitvorming|contract|overeenkomst|adviezen|memo|\bbrie(f|ven)\b|presentatie|raadsbrie|informatiebrie|risico|toezicht|controleert|bewaakt|controles?\b.*kwaliteit|kwaliteitscontrole/i;
  const plek = (re, z) => { const m = z.match(re); return m ? m.index : 1e9; };
  const aard = z => { const c = plek(CIJFER, z), s = plek(STUK, z); return c === 1e9 && s === 1e9 ? '' : c <= s ? 'cijfer' : 'stuk'; };
  const SOORT = [
    ['samenwerking', /afspra(ak|ken)\w* (over|rond|voor) (de )?samenwerking|samenwerkingsafspra|afspra(ak|ken)\b.*\b(met|tussen)\b.*(school|scholen|huisarts|politie|corporatie|partner|zorgverzekeraar|ggd)/i],
    ['raadstuk', /(raad|gemeenteraad|college)\b.*(ge[iï]nformeerd|inlicht|bericht)|raads(informatie)?brie|raadsvoorstel|collegevoorstel|collegebesluit/i],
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
  const ROUTE = {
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
    const bij = /wachttijd|wachtlijst|niet tijdig/i.test(z) ? 'wachttijden' : s !== 'raadstuk' && /kosten|budget|overschrijding|financi[eë]le risico/i.test(z) ? 'kosten' : { beleid: 'beleidsplan', toezicht: 'toezicht', samenwerking: 'samenwerking', afweging: 'raadsvoorstel', raadstuk: 'raadsinformatiebrief' }[s] || '';
    return (kw + ' ' + bij).trim();
  }
  const metRegels = new Set(['werkwijze', 'beleid']);
  // regelingen over organisatie horen niet bij een vraag naar criteria of beleid
  const NIET = /aanwijzing|mandaat|adviesraad|cli[eë]ntenraad|machtiging|volmacht|delegatie|gemeenschappelijke regeling/i;
  function antwoord(v, H) {
    const { A, E, g, raadl, dat } = H, s = v.st, p = [], rg = v.rg && v.rg.filter(x => !NIET.test(x.t));
    const regels = () => v.bezig ? '<p class="k">Regels zoeken bij overheid.nl…</p>' : rg && rg.length ? '<p>De vastgestelde regels zijn al openbaar:</p>' + rg.slice(0, v.rgt.length > 1 ? 6 : 3).map(x => `<p>${A(x.u, x.t)} <span class="k">sinds ${dat(x.d)}</span></p>`).join('') : v.fout ? '<p class="k">overheid.nl gaf geen antwoord. Zoek de regels op lokaleregelgeving.overheid.nl.</p>' : v.rg ? `<p class="k">Geen vastgestelde regels gevonden met "${E(v.rgt.join('" of "'))}" in de titel.</p>` : '';
    if (s === 'werkwijze') p.push(regels(), '<p>Werkinstructies, formats en procesbeschrijvingen zijn meestal niet gepubliceerd. Vraag ze op bij de vakafdeling. Staat de werkwijze nergens op papier, dan hoeft de gemeente er geen stuk voor te maken; zeg dat dan.</p>');
    else if (s === 'voorlichting') p.push('<p>Kijk eerst wat al openbaar is: de website van de gemeente, folders en berichten in huis-aan-huisbladen. Verwijs naar de precieze pagina.</p>', '<p>Een communicatieplan of standaardbrief is meestal niet gepubliceerd. Vraag die op bij de vakafdeling of bij communicatie.</p>');
    else if (s === 'beleid') p.push(regels(), '<p>Beleidsnota\'s en plannen die de raad vaststelde, staan bij de raadsstukken. Voor uitvoeringsplannen vraag je de vakafdeling.</p>', raadl(v));
    else if (s === 'raadstuk') p.push('<p>Deze stukken zijn al openbaar, tenzij er geheimhouding op ligt. Geef de links door; dat is genoeg.</p>', raadl(v), '<p class="k">Stukken die alleen naar het college gingen, staan hier niet altijd bij. Vraag die op bij het bestuurssecretariaat.</p>');
    else if (s === 'afweging') p.push('<p>Begin bij de voorstellen aan de raad: daarin staan de keuze en de argumenten. Die zijn al openbaar.</p>', raadl(v), '<p>Collegevoorstellen en ambtelijke adviezen liggen in het dossier. Voor persoonlijke beleidsopvattingen in interne stukken gelden aparte regels; leg die voor aan de jurist.</p>');
    else if (s === 'toezicht') p.push('<p>Vraag de toezichtrapporten, het toezichtkader en het jaarverslag op bij de toezichthouder. Dat kan een eigen team zijn, of een andere organisatie zoals de GGD.</p>', raadl(v), '<p class="k">Een rapport over één aanbieder raakt het belang van dat bedrijf. Leg het eerst voor aan de jurist.</p>');
    else if (s === 'samenwerking') p.push('<p>Geen antwoord in open bronnen. Samenwerkingsafspraken en convenanten liggen bij de vakafdeling. Doen meer partijen mee, dan moeten die misschien eerst hun mening kunnen geven.</p>', raadl(v));
    else p.push('<p>Geen cijfer, maar stukken: besluiten, plannen of brieven waarin staat wat de gemeente deed. Kijk eerst wat naar de raad ging; dat is al openbaar.</p>', raadl(v), '<p>De rest ligt bij de vakafdeling.</p>');
    return p.join('');
  }
  g.WOOB = { aard, soort, ROUTE, zoek, metRegels, antwoord };
})(typeof window === 'undefined' ? globalThis : window);
