// Live cijfers per gemeente van het CBS. Code en rekenregels overgenomen uit indicatoren.html (Indicatoren belicht), niet met de hand wijzigen.
(function (g) {
  const CBSAPI = 'https://opendata.cbs.nl/ODataApi/OData/', JMAPI = 'https://dataderden.cbs.nl/ODataApi/OData/';
  const MIN_U = 50; // ondergrens voor een zelf berekend aandeel
  const deelU = (t, n) => t == null || n == null || n < MIN_U ? null : 100 * t / n;
  const UBRON = {
    jm: { api: JMAPI, t: '20399NED', geo: 'RegioS', per: 'JJ' },
    ind: { api: CBSAPI, t: '85098NED', geo: 'RegioS', per: 'JJ' },
    traj: { api: CBSAPI, t: '85097NED', geo: 'RegioS', per: 'JJ', extra: "VerwijzerJeugdzorg eq 'T001376'" },
    trajV: { api: CBSAPI, t: '85097NED', geo: 'RegioS', per: 'JJ', extra: "(VerwijzerJeugdzorg eq 'T001376' or VerwijzerJeugdzorg eq 'A044132')", samen: 1 },
    kost: { api: CBSAPI, t: '83454NED', geo: 'Regio', per: 'JJ', extra: "VormenVanJeugdzorg eq 'A045561'" },
    vsv: { api: CBSAPI, t: '84780NED', geo: 'Regiokenmerken', per: 'SJ', extra: "Geslacht eq 'T001038'" },
    jmuitk: { api: JMAPI, t: '20397NED', geo: 'RegioS', per: 'JJ', dim: 'Uitkeringspositie', extra: "Woonsituatie eq 'T001290'" },
    neet: { api: CBSAPI, t: '86444NED', geo: 'RegioS', per: 'JJ', dim: 'Onderwijsvolgend', dim2: 'Arbeidskenmerken', extra: "Uitkering eq 'T001410' and GeregistreerdWerkzoekendeBijUWV eq 'T001615'" }, // geen geneste 'or': daarop geeft de CBS-dienst HTTP 500
    verh: { api: CBSAPI, t: '60048ned', geo: 'RegioS', per: 'JJ' },
    huw: { api: CBSAPI, t: '37890', geo: 'RegioS', per: 'JJ' },
    arm: { api: CBSAPI, t: '86453NED', geo: 'RegioS', per: 'JJ', extra: "PersoonsEnHuishoudenskenmerken eq 'T009002'" },
    karm: { api: CBSAPI, t: '86454NED', geo: 'RegioS', per: 'JJ', extra: "PersoonsEnHuishoudenskenmerken eq 'T009002'" },
    nap: { api: CBSAPI, t: '86339NED', geo: 'RegioS', per: 'JJ', extra: "Geslacht eq 'T001038' and Persoonskenmerken eq 'T009002' and GeboortelandOuders eq 'T001638' and Herkomstland eq 'T001040'" },
    uitk: { api: CBSAPI, t: '80794ned', geo: 'RegioS', per: 'MM12' },
    re: { api: CBSAPI, t: '85588NED', geo: 'RegioS', per: 'MM12', extra: "TypeReIntegratieParticipatievoorz eq 'T001535' and StatusVoorziening eq 'A048171'" },
    agv: { api: CBSAPI, t: '85980NED', geo: 'RegioS', per: 'MM12', extra: "Kenmerken eq 'T001038' and AandachtsgroepVolkshuisvesting eq 'T001692'" },
    bwon: { api: CBSAPI, t: '85896NED', geo: 'RegioS', per: 'JJ', extra: "Geslacht eq 'T001038' and KenmerkenVanPersonen eq 'T009002' and TypeMaatwerkvoorziening eq 'A048196'" },
    misd: { api: CBSAPI, t: '83648NED', geo: 'RegioS', per: 'JJ', extra: "SoortMisdrijf eq 'T001161'" },
    gew: { api: CBSAPI, t: '83648NED', geo: 'RegioS', per: 'JJ', extra: "SoortMisdrijf eq 'CRI3000'" },
    vern: { api: CBSAPI, t: '83648NED', geo: 'RegioS', per: 'JJ', extra: "SoortMisdrijf eq 'CRI2000'" },
    inbr: { api: CBSAPI, t: '83651NED', geo: 'RegioS', per: 'JJ', extra: "GebruikVanGeweld eq 'T001540' and SoortDiefstal eq 'CRI1135'" },
    wink: { api: CBSAPI, t: '83651NED', geo: 'RegioS', per: 'JJ', extra: "GebruikVanGeweld eq 'T001540' and SoortDiefstal eq 'CRI1137'" },
    vest: { api: CBSAPI, t: '81575NED', geo: 'RegioS', per: 'JJ', extra: "BedrijfstakkenBranchesSBI2008 eq 'T001081'" },
    banen: { api: CBSAPI, t: '83582NED', geo: 'RegioS', per: 'JJ', extra: "BedrijfstakkenBranchesSBI2008 eq 'T001081'" },
    nietw: { api: CBSAPI, t: '86098NED', geo: 'RegioS', per: 'MM12', extra: "Gebruiksfunctie eq 'A045365'" },
    overl: { api: JMAPI, t: '47021NED', geo: 'RegioS', per: 'JJ', extra: "Overlast eq '0.0.0 '" },
    nab: { api: CBSAPI, t: '80305ned', geo: 'RegioS', per: 'JJ' },
    gm24: { api: CBSAPI, t: '86137NED', geo: 'RegioS', per: null, jaar: 2024, extra: "Leeftijd eq '10000' and Marges eq 'MW00000'" },
    bodem: { api: CBSAPI, t: '86211NED', geo: 'AlleRegioIndelingen', per: null, jaar: 2022 },
    rmon: { api: CBSAPI, t: '86109NED', geo: 'RegioS', per: 'JJ', extra: "SoortRijksmonument eq 'T001286'" },
    wegl: { api: CBSAPI, t: '70806ned', geo: 'RegioS', per: 'JJ', extra: "SoortRijbanen eq 'A047344'" },
    fiets: { api: CBSAPI, t: '85020NED', geo: 'RegioS', per: 'JJ', dim: 'FietsnetwerkNaarWegtype' },
    kwb25: { api: CBSAPI, t: '86165NED', geo: 'WijkenEnBuurten', per: null, jaar: 2025, nl: 'NL00' },
    km25: { api: CBSAPI, t: '86409NED', geo: 'Regio', per: null, jaar: 2025 },
    pheff: { api: CBSAPI, t: '83642NED', geo: 'RegioS', per: 'JJ', extra: "GemeentelijkeHeffingenVanaf2017 eq 'A047002'" },
    ewon: { api: CBSAPI, t: '81528NED', geo: 'RegioS', per: 'JJ', extra: "Woningkenmerken eq 'T001100'" },
    zon: { api: CBSAPI, t: '85005NED', geo: 'RegioS', per: 'JJ', heel: 1, dim: 'SectorEnVermogensklasse', extra: "(SectorEnVermogensklasse eq 'E007161' or SectorEnVermogensklasse eq 'E007037' or SectorEnVermogensklasse eq 'T001081')" },
    bw: { api: CBSAPI, t: '85588NED', geo: 'RegioS', per: 'MM12', extra: "TypeReIntegratieParticipatievoorz eq 'A047998' and StatusVoorziening eq 'A048171'" }
  };
  const UCACHE = {};
  function uLaad(b, gm) {
    const k = b + gm; if (UCACHE[k]) return UCACHE[k];
    const u = UBRON[b];
    const f = `(startswith(${u.geo},'GM${gm}') or startswith(${u.geo},'${u.nl || 'NL01'}'))${u.per ? ` and substringof('${u.per}',Perioden)` : ''}${u.extra ? ' and ' + u.extra : ''}`; // zonder per: tabel met één jaar (u.jaar)
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
    return (UCACHE[k] = fetch(`${u.api}${u.t}/TypedDataSet?$format=json&$filter=${encodeURIComponent(f)}`, { signal: ac.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      // heel: het CBS zet een half jaar onder de code van het hele jaar ("2026 t/m Q2"); alleen hele jaren tellen
      .then(j => !u.heel ? j : fetch(`${u.api}${u.t}/Perioden?$format=json&$select=Key,Title`, { signal: ac.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(p => { const d = new Set(p.value.filter(x => /t\/m/.test(x.Title)).map(x => x.Key.trim())); return { value: j.value.filter(x => !d.has(x.Perioden.trim())) }; }))
      .then(j => {
        const gmR = {}, nl = {};
        j.value.forEach(x => {
          const doel = String(x[u.geo]).trim() === (u.nl || 'NL01') ? nl : gmR, y = u.per ? +x.Perioden.slice(0, 4) : u.jaar;
          if (u.samen) { const v = String(x.VerwijzerJeugdzorg).trim(); if (v === 'A044132') { (doel[y] = doel[y] || {}).toegang = x.TotaalJeugdhulptrajectenInNatura_1; } else doel[y] = Object.assign(doel[y] || {}, x); }
          else if (u.dim) (doel[y] = doel[y] || {})[String(x[u.dim]).trim() + (u.dim2 ? '|' + String(x[u.dim2]).trim() : '')] = x; // meer rijen per jaar: per waarde van de dimensie (of twee dimensies, 'a|b')
          else doel[y] = x;
        });
        return { gm: gmR, nl };
      })
      .catch(e => { delete UCACHE[k]; throw e; })
      .finally(() => clearTimeout(to)));
  }
  const uFmt = (v, f) => v == null ? '–' : f === 'eur' ? '€ ' + Math.round(v).toLocaleString('nl-NL') : f === 'pct0' ? Math.round(v).toLocaleString('nl-NL') + '%' : f === 'pct' ? v.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%' : f === 'd1' ? v.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : f === 'p2' ? v.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString('nl-NL');

  const UIT = {
    "publiek|Verhuizingen binnen en naar de gemeente": { b: "verh", w: x => x.BinnenGemeentenVerhuisdenRelatief_6 == null ? null : x.BinnenGemeentenVerhuisdenRelatief_6 + (x.GevestigdInDeGemeenteRelatief_7 || 0), f: "n", l: "per 1.000 inwoners verhuisd binnen of naar de gemeente" },
    "publiek|Huwelijken naar woonplaats van het paar": { b: "huw", w: x => deelU(x.BeidenWonenNietInHuwelijksgemeente_5, x.TotaalHuwelijkssluitingen_1), f: "pct", l: "van de huwelijken: beide partners wonen elders" },
    "jeugd|Kinderen in een bijstandsgezin": { b: "jm", w: r => r.KinderenInBijstandsgezinnen_5, f: "pct", l: "van de kinderen tot 18 jaar" },
    "jeugd|Jongeren verdacht van een misdrijf": { b: "jm", w: r => r.GeregistreerdeVerdachten_8, f: "n", l: "verdachten per 10.000, tot 23 jaar" },
    "jeugd|Jongeren op de arbeidsmarkt": { b: "jm", w: r => r.WerkzameJongeren_7, f: "pct", l: "van de jongeren van 15 tot 27 jaar werkt" },
    "jeugd|Jongeren met een uitkering, naar soort": { b: "jmuitk", w: r => { const t = r.T001410 && r.T001410.Jongeren15Tot27Jaar_1, a = r.A045274 && r.A045274.Jongeren15Tot27JaarRelatief_2; return t == null || a == null || t < 1000 ? null : a; }, f: "pct", l: "van de jongeren van 15 tot 27 jaar heeft een uitkering", leeg: "minder dan 1.000 jongeren" },
    "jeugd|Kosten jeugdzorg per inwoner": { b: "kost", w: r => r.GerealiseerdeKostenPer1000Inwoners_4, f: "eur", l: "per inwoner" },
    "jeugd|Jongeren met jeugdhulp": { b: "ind", w: r => r.JongerenMetJeugdhulpInNatura_1, f: "pct", l: "van de jongeren tot 18 jaar", vl: 1 },
    "jeugd|Jongeren met jeugdbescherming": { b: "ind", w: r => r.JongerenMetJeugdbescherming_3, f: "pct", l: "van de jongeren tot 18 jaar", vl: 1 },
    "jeugd|Jongeren met jeugdreclassering": { b: "ind", w: r => r.JongerenMetJeugdreclassering_5, f: "pct", l: "van de jongeren van 12 tot 23 jaar", vl: 1 },
    "jeugd|Wie verwijst en wie de hulp geeft": { b: "trajV", w: r => deelU(r.toegang, r.TotaalJeugdhulptrajectenInNatura_1), f: "pct", l: "van de trajecten via de gemeentelijke toegang", vl: 1 },
    "jeugd|Hoe de hulp start: nieuw, opnieuw of in crisis": { b: "traj", w: r => deelU(r.HerhaaldBeroep_4, r.TotaalBegonnenTrajecten_2), f: "pct", l: "van de begonnen trajecten is opnieuw in de hulp", vl: 1 },
    "jeugd|Duur van afgesloten trajecten": { b: "traj", w: r => { const a = ['k_1Tot2Jaar_11', 'k_2Tot3Jaar_12', 'k_3Tot4Jaar_13', 'k_4JaarOfLanger_14'].reduce((x, k) => x + (r[k] || 0), 0); const t = ['k_0Tot3Maanden_8', 'k_3Tot6Maanden_9', 'k_6MaandenTot1Jaar_10'].reduce((x, k) => x + (r[k] || 0), a); return a ? deelU(a, t) : null; }, f: "pct", l: "duurde langer dan een jaar", vl: 1 },
    "jeugd|Reden van beëindiging": { b: "traj", w: r => deelU(r.BeeindigdVolgensPlan_16, (r.BeeindigdVolgensPlan_16 || 0) + (r.TotaalVoortijdigAfgesloten_17 || 0)), f: "pct", l: "volgens plan, bij bekende reden", vl: 1 },
    "jikp|Voortijdig schoolverlaten": { b: "vsv", w: r => r.VoortijdigSchoolverlaters_2 < 30 ? null : deelU(r.VoortijdigSchoolverlaters_2, r.Leerlingen_1), f: "pct", l: "van de leerlingen", sj: 1 },
    "jikp|Jongeren zonder werk en onderwijs": { b: "neet", w: r => { const t = r['T001144|T001095'] && r['T001144|T001095'].Jongeren15Tot27Jaar_1, n = r['2020252|3000805'] && r['2020252|3000805'].Jongeren15Tot27Jaar_1; return t == null || n == null || t < 5000 ? null : 100 * n / t; }, f: "pct", l: "van de jongeren van 15 tot 27 jaar volgt geen onderwijs en werkt niet", vl: 1, leeg: "minder dan 5.000 jongeren; het CBS rondt af op honderdtallen, te grof voor een aandeel" },
    "schulden|Personen in armoede": { b: "arm", w: x => x.PersonenArmRelatief_22, f: "pct", l: "van de inwoners leeft onder de armoedegrens", vl: 1 },
    "schulden|Kinderen in armoede": { b: "karm", w: x => x.KinderenTotaal_1 == null || x.KinderenTotaal_1 < 0.5 ? null : x.KinderenArmRelatief_4, f: "pct", l: "van de kinderen groeit op onder de armoedegrens", vl: 1 },
    "werk|Netto-arbeidsparticipatie": { b: "nap", w: x => x.NettoArbeidsparticipatie_3, f: "pct0", l: "van de inwoners van 15 tot 75 jaar werkt" },
    "werk|Personen met bijstand": { b: "uitk", w: x => x.BijstandTotDeAOWLeeftijd_7, f: "n", dec: 1, geenNl: 1, l: "personen met bijstand" },
    "werk|Personen met WW (UWV)": { b: "uitk", w: x => x.Werkloosheid_4, f: "n", dec: 1, geenNl: 1, l: "personen met WW" },
    "werk|Personen met een uitkering bij arbeidsongeschiktheid (UWV)": { b: "uitk", w: x => x.ArbeidsongeschiktheidTotaal_8, f: "n", dec: 1, geenNl: 1, l: "personen met een uitkering bij arbeidsongeschiktheid" },
    "werk|Jongeren op de arbeidsmarkt": { b: "jm", w: r => r.WerkzameJongeren_7, f: "pct", l: "van de jongeren van 15 tot 27 jaar werkt" },
    "werk|Lopende re-integratievoorzieningen": { b: "re", w: x => x.ReIntegratieParticipatievoorzieningen_1, f: "n", dec: 1, geenNl: 1, l: "lopende voorzieningen" },
    "werk|Beschut werk": { b: "bw", w: x => x.ReIntegratieParticipatievoorzieningen_1, f: "n", dec: 1, geenNl: 1, l: "lopende voorzieningen beschut werk" },
    "opvang|Uitstroom uit instellingen, wonend in de gemeente": { b: "agv", w: r => r.TotaalPersonen_1, f: "n", l: "personen uit intramurale Wmo, ggz of jeugdzorg", dec: 1 },
    "veiligheid|Geregistreerde misdrijven": { b: "misd", w: x => x.GeregistreerdeMisdrijvenPer1000Inw_3, f: "d1", l: "misdrijven per 1.000 inwoners", vl: 1 },
    "veiligheid|Overlast geregistreerd door de politie": { b: "overl", w: x => x.GeregistreerdeOverlast_1, f: "n", geenNl: 1, l: "registraties van overlast bij de politie" },
    "veiligheid|Opgehelderde misdrijven": { b: "misd", w: x => x.OpgehelderdeMisdrijvenRelatief_5, f: "pct", l: "van de geregistreerde misdrijven opgehelderd", vl: 1 },
    "veiligheid|Gewelds- en seksuele misdrijven": { b: "gew", w: x => x.GeregistreerdeMisdrijvenPer1000Inw_3, f: "d1", l: "per 1.000 inwoners", vl: 1 },
    "veiligheid|Diefstallen uit woning": { b: "inbr", w: x => x.GeregistreerdeDiefstallenPer1000Inw_3, f: "d1", l: "per 1.000 inwoners", vl: 1 },
    "veiligheid|Winkeldiefstallen": { b: "wink", w: x => x.GeregistreerdeDiefstallenPer1000Inw_3, f: "d1", l: "per 1.000 inwoners", vl: 1 },
    "veiligheid|Vernielingen en misdrijven tegen de openbare orde": { b: "vern", w: x => x.GeregistreerdeMisdrijvenPer1000Inw_3, f: "d1", l: "per 1.000 inwoners", vl: 1 },
    "economie|Vestigingen van bedrijven": { b: "vest", w: x => x.Vestigingen_1, f: "n", geenNl: 1, l: "vestigingen van bedrijven op 1 januari", vl: 1 },
    "economie|Voorraad werkruimte: niet-woningen naar functie": { b: "nietw", w: x => x.EindstandVoorraad_22, f: "n", dec: 1, geenNl: 1, l: "verblijfsobjecten zonder woonfunctie (eind van de maand)" },
    "economie|Banen van werknemers": { b: "banen", w: x => x.BanenVanWerknemersInDecember_1 == null ? null : x.BanenVanWerknemersInDecember_1 * 1000, f: "n", geenNl: 1, l: "banen van werknemers in december" },
    "verkeer|Lengte van gemeentelijke wegen": { b: "wegl", w: x => x.Weglengte_1, f: "n", geenNl: 1, l: "km weg in beheer van de gemeente" },
    "verkeer|Afstand tot een oprit van een hoofdweg": { b: "nab", w: x => x.AfstandTotOpritHoofdverkeersweg_100, f: "d1", l: "km gemiddeld tot een oprit van een hoofdverkeersweg" },
    "verkeer|Fietsnetwerk met een eigen fietspad": { b: "fiets", w: x => { const t = x.T001620 && x.T001620.LengteVanFietsnetwerk_1; if (!t) return null; return 100 * ['A052038', 'A050212', 'A052039', 'A050213', 'A050216'].reduce((s, k) => s + ((x[k] && x[k].LengteVanFietsnetwerk_1) || 0), 0) / t; }, f: "pct", l: "van het fietsnetwerk is een fiets- of bromfietspad apart van de rijbaan" },
    "mobiliteit|Auto's per huishouden": { b: "kwb25", w: x => x.PersonenautoSParticulierenPerHh_107, f: "d1", l: "personenauto's van particulieren per huishouden" },
    "mobiliteit|Kilometers per personenauto": { b: "km25", w: x => x.GemiddeldJaarkilometrage_1, f: "n", l: "km per personenauto per jaar" },
    "mobiliteit|Afstand tot een treinstation": { b: "nab", w: x => x.AfstandTotTreinstationsTotaal_101, f: "d1", l: "km gemiddeld tot een treinstation" },
    "mobiliteit|Parkeerheffingen per inwoner": { b: "pheff", w: x => x.GemeentelijkeHeffingenEuroInwoner_2, f: "eur", geenNl: 1, l: "begrote parkeerheffingen per inwoner" },
    "sport|Afstand tot een zwembad": { b: "nab", w: x => x.AfstandTotBinnenzwembad_104, f: "d1", l: "km gemiddeld tot het dichtstbijzijnde binnenzwembad" },
    "sport|Sportterrein": { b: "bodem", w: x => x.Sportterrein_29, f: "n", geenNl: 1, l: "hectare sportterrein", leeg: "de tabel volgt de gemeentelijke indeling van 2022" },
    "sport|Niet-sporters": { b: "gm24", w: x => x.WekelijkseSporters_14 == null ? null : 100 - x.WekelijkseSporters_14, f: "pct", l: "van de inwoners van 18 jaar en ouder sport niet wekelijks" },
    "sport|Voldoet aan de beweegrichtlijnen": { b: "gm24", w: x => x.VoldoetAanBeweegrichtlijnen_13, f: "pct", l: "van de inwoners van 18 jaar en ouder voldoet aan de beweegrichtlijnen" },
    "cultuur|Rijksmonumenten": { b: "rmon", w: x => x.Rijksmonumenten_1, f: "n", geenNl: 1, l: "rijksmonumenten op 31 december" },
    "cultuur|Afstand tot een bibliotheek": { b: "nab", w: x => x.AfstandTotBibliotheek_103, f: "d1", l: "km gemiddeld tot de dichtstbijzijnde bibliotheek (vestiging of servicepunt)" },
    "cultuur|Afstand tot museum, podium en bioscoop": { b: "nab", w: x => x.AfstandTotPodiumkunstenTotaal_110, f: "d1", l: "km gemiddeld tot het dichtstbijzijnde podium voor podiumkunsten" },
    "groen|Stedelijk groen en recreatieterrein": { b: "bodem", w: x => x.StedelijkGroen_28, f: "n", geenNl: 1, l: "hectare stedelijk groen (parken en plantsoenen)", leeg: "de tabel volgt de gemeentelijke indeling van 2022" },
    "energie|Zonnestroom: opgesteld vermogen": { b: "zon", vol: 1, geenNl: 1, w: x => x.E007161 && x.E007161.OpgesteldVermogenVanZonnepanelen_2 != null ? x.E007161.OpgesteldVermogenVanZonnepanelen_2 / 1000 : null, f: "n", l: "MWp aan zonnepanelen, stand 31 december" },
    "energie|Woningen met zonnepanelen": { b: "kwb25", w: x => x.WoningenMetZonnestroom_59, f: "pct0", l: "van de woningen heeft zonnepanelen" },
    "warmte|Aardgasvrije woningen": { b: "kwb25", w: x => x.AardgasvrijeWoningen_57, f: "pct0", l: "van de woningen is aardgasvrij" },
    "warmte|Gasverbruik per woning": { b: "kwb25", w: x => x.GemiddeldAardgasverbruik_55, f: "n", l: "m³ aardgas per woning gemiddeld, aardgasvrije woningen meegeteld met 0" },
    "warmte|Woningen op een warmtenet en elektrisch verwarmd": { b: "kwb25", w: x => x.WoningenHoofdzElektrischVerwarmd_60, f: "pct0", l: "van de woningen wordt vooral elektrisch verwarmd" },
    "warmte|Gas- en stroomverbruik van woningen door de jaren": { b: "ewon", w: x => x.GemiddeldAardgasverbruik_1, f: "n", l: "m³ aardgas per woning gemiddeld" }
  };
  async function cijfer(sleutel, gm) {
    const u = UIT[sleutel]; if (!u) return null;
    const d = await uLaad(u.b, gm), nu = new Date().getFullYear();
    const j = Object.keys(d.gm).map(Number).filter(y => u.w(d.gm[y]) != null && !(u.vol && y >= nu)).sort((a, b) => b - a).slice(0, 3);
    if (!j.length || j[0] < nu - 2) return { leeg: 1, tabel: UBRON[u.b].t };
    const lab = y => u.sj ? y + '/' + String(y + 1).slice(2) : u.dec ? 'december ' + y : String(y);
    return { r: j.map(y => ({ j: lab(y), v: uFmt(u.w(d.gm[y]), u.f), nl: d.nl[y] && !u.geenNl && u.w(d.nl[y]) != null ? uFmt(u.w(d.nl[y]), u.f) : null })), l: u.l, tabel: UBRON[u.b].t };
  }
  g.WOOC = { cijfer, // zoekt op de naam van de kaart; een vraag naar geld krijgt alleen een bedrag, en andersom
    sleutel: (naam, vraag) => { const geld = /\bkost|bedrag|uitgaven|uitgegeven|euro\b|€|heffing/i.test(vraag); return Object.keys(UIT).find(k => k.slice(k.indexOf('|') + 1) === naam && (UIT[k].f === 'eur') === geld); },
    aandeel: k => /^pct/.test(UIT[k].f), sleutels: Object.keys(UIT) };
})(typeof window === 'undefined' ? globalThis : window);
