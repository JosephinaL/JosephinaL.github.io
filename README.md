# Open Data Atelier

Van open data naar een bruikbaar instrument, voor elke gemeente. Door Josephine Linders.

**Site:** [www.OpenDataAtelier.nl](https://www.opendataatelier.nl)

Instrumenten voor gemeentelijke vraagstukken, gebouwd op openbare registraties. Geen rapporten en geen dashboards: met een instrument kies je zelf waar je kijkt. Elk instrument werkt voor alle 342 Nederlandse gemeenten: kies een gemeente en de pagina rekent ter plekke. Geen installatie, geen account.

De homepage heeft drie ingangen: Instrumenten (zoek voor je gemeente naar antwoorden op vraagstukken), Indicatoren belicht (ontdek wat je per beleidsdomein kunt meten) en Registraties belicht (toets de registratie onder de cijfers).

### Zoeken op de site

Elke pagina heeft in de kop een knop Zoeken (ook met de toets `/`). Het zoeken gebeurt in de browser, in een vaste lijst in `zoeken/zoeken.js`: de instrumenten, de tegels van Registraties belicht, de overzichtspagina's en de thema's en kaarten van Indicatoren belicht, met naam, trefwoorden en de tekst van tegels en Meer weten. Resultaten staan per onderdeel; een kaart van Indicatoren belicht opent haar thema. Geen zoekdienst van buiten: wat je typt, wordt niet verstuurd en niet geteld. De gekozen gemeente gaat mee naar de pagina die je opent.

## Instrumenten

Ingedeeld naar de Iv3-hoofdtaakvelden: een instrument staat bij het taakveld waar de gemeente het boekt. Uitzonderingen: een thema-plank voor een dwarsdoorsnede die de Iv3 niet als taakveld kent (Energietransitie en klimaatadaptatie), en de Werkbank.

| Instrument | Pagina | Vraag | Bronnen |
|---|---|---|---|
| **Thema · Energietransitie en klimaatadaptatie** (over de taakvelden heen; de Iv3 kent geen eigen taakveld voor energie of klimaatadaptatie) | | | |
| Label C-kantoren | [labelc.html](https://josephinelinders.nl/labelc.html) | Welke kantoren voldoen aan de energielabel C-plicht, pand voor pand? | BAG, RIVM (energielabels), RCE (rijksmonumenten), Kadaster (gemeentelijke monumenten, Publiekrechtelijke Beperkingen Wkpb), CBS |
| Gas en warmte per buurt | [warmte.html](https://josephinelinders.nl/warmte.html) | Van het gas af: hoe elke buurt nu verwarmt. Aardgas, aardgasvrij, gas- en stroomverbruik, stadsverwarming en zonnestroom per buurt; warmtepompen en isolatie met ISDE-subsidie; warmtenetten in ontwikkeling. | CBS (Kerncijfers wijken en buurten, energie), PDOK, RVO (ISDE, WarmteAtlas) |
| Elektriciteit per buurt | [energie.html](https://josephinelinders.nl/energie.html) | Wat het stroomnet per buurt doet: afname, teruglevering en het moment van de piek, met een gemiddelde winter- en zomerdag. | Energiegebiedsprofielen (gezamenlijke netbeheerders), BAG-werkbank, PDOK |
| Zonnestroom per gemeente | [zonnestroom.html](https://josephinelinders.nl/zonnestroom.html) | Wie wekt op, en waar: woningdaken, bedrijfsdaken, kassen of velden? Vermogen sinds 2019, met de eigen RES-regio. | CBS (zonnestroom 85005NED, wind per RES-regio 85004NED, Gebieden in Nederland, inwoners), PDOK |
| Energielabelkalender | [energielabelkalender.html](https://josephinelinders.nl/energielabelkalender.html) | Welke energie-eis raakt welk gebouw, en wanneer: label C kantoren (2023), huurwoningen (2029), utiliteit (2030, 2033). Per gemeente, wijk en buurt; utiliteitspanden per pand. | BAG (Kadaster), energielabels (EP-Online van RVO voor woningen; RIVM voor andere gebouwen, nu en 1 juli 2022), rijksmonumenten (RCE), CBS (eigendom per buurt), PDOK |
| Klimaat per buurt | [klimaat.html](https://josephinelinders.nl/klimaat.html) | Hoe heet en hoe nat was het vorige jaar, naast een gemiddeld jaar en wat het KNMI rond 2050 verwacht? En per buurt: gevoelstemperatuur, boomkronen, schaduw, verharding en regen. | KNMI (dagkaarten temperatuur, regenradar, klimaatkaarten bij KNMI'23), Klimaateffectatlas (op aanvraag), CBS (Iv3 riolering), CBS-buurtgrenzen via PDOK |
| **0 · Bestuur en ondersteuning (financiën)** | | | |
| Iv3-spiegel | [iv3spiegel.html](https://josephinelinders.nl/iv3spiegel.html) | Waar gaat het geld van een gemeente heen, en deed ze wat ze van plan was? | Iv3 (CBS) |
| Iv3-panorama | [iv3panorama.html](https://josephinelinders.nl/iv3panorama.html) | Waar wijkt een gemeente af in de verdeling van haar uitgaven? | Iv3 (CBS) |
| Rijksgeld per gemeente | [rijksgeld.html](https://josephinelinders.nl/rijksgeld.html) | Welk ministerie betaalt wat aan je gemeente? | Financiële instrumenten (Rijk), budgetten SZW, Iv3 (CBS) |
| Rijksverdeling per gemeente | [rijksverdeling.html](https://josephinelinders.nl/rijksverdeling.html) | Hoe verdeelt het Rijk het gemeentefonds over je gemeente: algemene, integratie- en decentralisatie-uitkeringen voor 2026 en 2027 en meerjarig tot en met 2030, de rekensom tot op de maatstaf, met zelf meerekenen? | BZK (rekenmodel en circulaire gemeentefonds), CBS (Maatstaven Financiële-verhoudingswet, Iv3-begroting 2026) |
| BUIG-budget per gemeente | [bijstandsbudget.html](https://josephinelinders.nl/bijstandsbudget.html) | Wat geeft het Rijk je gemeente voor bijstand, hoe verschuift het aandeel van 2026 naar 2027 en hoe verhoudt het budget zich tot wat de gemeente zelf uitgaf? Met alle gemeenten op een kaart. | SZW (budgetten bijstand en LKS 2026 en 2027), CBS (gemeentegrenzen via PDOK) |
| Woonlasten per gemeente | [woonlasten.html](https://josephinelinders.nl/woonlasten.html) | Wat vraagt de gemeente voor wonen aan OZB, riool en afval, en dempt de raad de WOZ-stijging? | CBS (heffingen per gemeente 83642NED, WOZ 85036NED, woningvoorraad 86286NED, kerncijfers wijken en buurten) |
| Burgerzaken per gemeente | [balie.html](https://josephinelinders.nl/balie.html) | Wat komt er aan de balie aan: de reisdocumentenpiek, de rijbewijsverlengingen en de geboorteaangiftes per jaar? | NVVB (rekenmodel reisdocumentenpiek), CBS (rijbewijzen 83488NED, bevolking naar leeftijd 03759ned, rijbewijsbezit per gemeente, geboorten 37259ned), Zorginstituut (Openbaar databestand Integrale geboortezorg) |
| Akkoordvolger per gemeente | [akkoordvolger.html](https://josephinelinders.nl/akkoordvolger.html) | Wat laat open data zien van de doelen in een coalitieakkoord: nulmeting, verandering sindsdien en wat er per jaar nodig is voor een zelf ingevuld doel? | CBS (woningvoorraad per maand 86098NED, heffingen 83642NED, WOZ 85036NED, eigendom 86286NED, consumentenprijsindex 86141NED, bevolking 37230ned, uitkeringen 80794ned, jeugdzorg 85099NED, zonnestroom 85005NED, kerncijfers wijken en buurten) |
| Subsidies per gemeente | [subsidies.html](https://josephinelinders.nl/subsidies.html) | Welke subsidieregelingen heeft een gemeente in de lokale regelgeving staan, en op grond van welke verordening en beleidsregels? | CVDR (KOOP, CC0), scan van alle gemeenten; bedrag uit de Iv3-spiegel (CBS 45071NED) |
| Gemeenschappelijke regelingen per gemeente | [gemeenschappelijkeregelingen.html](https://josephinelinders.nl/gemeenschappelijkeregelingen.html) | In welke gemeenschappelijke regelingen zit een gemeente, met welke andere gemeenten, met welk doel en om hoeveel geld gaat het? | Register van Overheidsorganisaties (KOOP, CC0); CBS (Iv3 van gemeenschappelijke regelingen 45073NED) |
| **1 · Veiligheid** | | | |
| Misdrijven en overlast per wijk | [misdrijven.html](https://josephinelinders.nl/misdrijven.html) | Wat registreert de politie per wijk aan misdrijven en overlast, en gaat het omhoog of omlaag tegenover de drie jaren ervoor? Geen ranglijst, geen buurten, geen cijfer per inwoner. | Politie (misdrijven per wijk 47018NED, overlast per wijk 47024NED, via de dataset voor derden van het CBS), PDOK |
| **2 · Verkeer en vervoer** | | | |
| Verkeersongevallen per wijk | [verkeersongevallen.html](https://josephinelinders.nl/verkeersongevallen.html) | Waar in de gemeente gebeuren de geregistreerde ongevallen met letsel, wie is erbij betrokken en op wat voor weg? Geen ranglijst, geen losse ongevallen, geen cijfer per inwoner. | Rijkswaterstaat (BRON, jaarbestanden; per gemeente in de data-repository, map `vo/`), PDOK |
| **3 · Economie** | | | |
| Bedrijvigheid per buurt *(in ontwikkeling)* | [bedrijvigheid.html](https://josephinelinders.nl/bedrijvigheid.html) | Hoe gemengd zijn wonen en werken per buurt? | CBS, BAG, Iv3 |
| Gebied in beeld | [gebied.html](https://josephinelinders.nl/gebied.html) | Wat staat er op een bedrijventerrein of in een innovatiedistrict, en wat verandert er? | BAG, IBIS, CBS-buurten, RIVM |
| **4 · Onderwijs** | | | |
| Kinderopvang per buurt | [kinderopvang.html](https://josephinelinders.nl/kinderopvang.html) | Waar zitten dagopvang en bso, hoeveel plaatsen zijn er en hoeveel kinderen wonen er? | Landelijk Register Kinderopvang, BAG (Kadaster), CBS, DUO, PDOK |
| Basisonderwijs per buurt | [onderwijs.html](https://josephinelinders.nl/onderwijs.html) | Waar krimpen en groeien basisscholen tot 2035, en welk schooladvies krijgt groep 8 naast de achterstandsscore per school? | DUO, BAG/PDOK, CBS |
| Schoolgebouwen per gemeente | [schoolgebouwen.html](https://josephinelinders.nl/schoolgebouwen.html) | Welke schoolgebouwen staan er, hoe oud zijn ze, hoeveel leerlingen komen eraan, en wat vraagt het integraal huisvestingsplan per gebouw? | BAG (Kadaster), DUO (adressen, leerlingen, prognoses), energielabels (RIVM), Kadastrale kaart en PDOK |
| Hoger onderwijs: studenten per gemeente | [studenten.html](https://josephinelinders.nl/studenten.html) | Waar wonen de studenten van een stad, en waar studeren de jongeren uit een gemeente? | DUO (studenten per woon- en studeergemeente), CBS, PDOK |
| **6 · Sociaal domein** | | | |
| Wmo per wijk | [wmo.html](https://josephinelinders.nl/wmo.html) | Hoeveel inwoners krijgen Wmo-ondersteuning, wie zijn dat, wat kost het en hoe verhoudt het zich per wijk tot de vergrijzing? | CBS (Wmo-cliënten, Regionale kerncijfers, Kerncijfers wijken en buurten), Iv3 (CBS), PDOK |
| Jeugdzorg per wijk | [jeugdzorg.html](https://josephinelinders.nl/jeugdzorg.html) | Hoeveel jongeren krijgen jeugdzorg, hoe begint en eindigt de hulp, wat kost het en wie verwijst, door de jaren heen en per wijk? | CBS (Beleidsinformatie Jeugd, Kerncijfers wijken en buurten), PDOK |
| Werk en inkomen per wijk | [werkeninkomen.html](https://josephinelinders.nl/werkeninkomen.html) | Wie leeft van bijstand, per maand, per leefvorm en per wijk, wat zet de gemeente in aan re-integratie en beschut werk, en hoe staan rijksbudget en uitkeringslasten naast elkaar, en wat gaat er naar Wsw, beschut werk en re-integratie (Iv3 6.4 en 6.5, sinds 2.1)? Met WW en arbeidsongeschiktheid van UWV als context, apart gehouden. (Tot versie 2.0: Bijstand per wijk; `bijstand.html` stuurt door.) | CBS (Personen met een uitkering, Bijstandsuitkeringen, Re-integratievoorzieningen, Kerncijfers wijken en buurten), Iv3 (CBS), PDOK |
| Schulden per wijk | [schulden.html](https://josephinelinders.nl/schulden.html) | Hoeveel huishoudens hebben problematische schulden, bij welke schuldeisers, wie zijn het en in welke wijken? | CBS (Schuldenproblematiek in beeld), PDOK |
| Energiearmoede per buurt | [energiearmoede.html](https://josephinelinders.nl/energiearmoede.html) | Waar komen een slecht energielabel en een laag inkomen samen, en wie bezit de woning: de bewoner, een corporatie of een andere verhuurder? | CBS (Monitor Energiearmoede), EP-Online van RVO (energielabels), BAG, PDOK |
| Minimaregelingen per gemeente | [minimaregelingen.html](https://josephinelinders.nl/minimaregelingen.html) | Welke regelingen voor lage inkomens heeft een gemeente volgens de lokale regelgeving, naast alle andere gemeenten? Wat veel gemeenten hebben en hier niet gevonden is, wat weinig gemeenten hebben en deze wel, en de inkomensgrens waar de tekst die noemt. | KOOP (CVDR) |
| Veilig Thuis per gemeente | [veiligthuis.html](https://josephinelinders.nl/veiligthuis.html) | Hoe vaak vragen inwoners en professionals Veilig Thuis om advies of doen ze een melding, over welk geweld, wie meldt en wat gebeurt er daarna? | CBS (Beleidsinformatie Veilig Thuis) |
| Inburgering per gemeente | [inburgering.html](https://josephinelinders.nl/inburgering.html) | Wie werd inburgeringsplichtig onder de Wet inburgering 2021, hoe ver is elke jaargroep en in welke leerroute? Met de huisvesting van vergunninghouders en de opvangplekken voor asielzoekers | DUO (WI 2021 Instroom, Uitstroom en Leerroute), CBS (Regionale kerncijfers), BZK (Overzicht huisvesting vergunninghouders), ministerie van Asiel en Migratie (verdeelbesluiten Spreidingswet) |
| **7 · Volksgezondheid en milieu** | | | |
| Afval per gemeente | [afval.html](https://josephinelinders.nl/afval.html) | Hoeveel restafval haalt een gemeente op, wat blijft er na scheiding achteraf over, en waar zit het verschil met Nederland? | CBS (Huishoudelijk afval per gemeente, Nascheiding van restafval, Gemeentelijke afvalstoffen, Kerncijfers wijken en buurten) |
| **8 · Volkshuisvesting** | | | |
| Huishoudens en vergrijzing | [huishoudens.html](https://josephinelinders.nl/huishoudens.html) | Hoe zijn de huishoudens samengesteld, hoe snel vergrijst de gemeente sinds 1995, hoeveel ouderen wonen alleen, en in welke buurten? | CBS (Regionale kerncijfers, Personen in huishoudens, Kerncijfers wijken en buurten), PDOK |
| Bevolkingsontwikkeling per gemeente | [bevolking.html](https://josephinelinders.nl/bevolking.html) | Geboren, overleden, gekomen en gegaan: waar komt de groei vandaan, en past de sterfte bij de leeftijdsopbouw? | CBS (bevolkingsontwikkeling per jaar en maand, geboorte, bevolking en overledenen naar leeftijd, Kerncijfers wijken en buurten), PDOK |
| Woningvoorraad en leegstand | [woningen.html](https://josephinelinders.nl/woningen.html) | Hoeveel woningen zijn er, wie bezit ze, wat komt er elk jaar bij, hoeveel staan er leeg en hoe lang al? | CBS (Woningvoorraad, Landelijke Monitor Leegstand, Levensloop van woningen, Kerncijfers wijken en buurten), PDOK |
| Bouwstroom | [bouwstroom.html](https://josephinelinders.nl/bouwstroom.html) | Welke woningen zijn vergund, in aanbouw of net klaar, en waar is het verwachte bouwjaar al voorbij? | BAG, Officiële bekendmakingen (gemeenteblad), CBS |
| Sociale huur per gemeente | [sociale-huur.html](https://josephinelinders.nl/sociale-huur.html) | Hoeveel sociale huur er is, waardoor dat verandert en voor wie: corporatiewoningen en hun DAEB-deel, nieuwbouw, sloop, verkoop en overdracht per jaar, vergunde huurwoningen, huurtoeslag en woonquote. | CBS (Voorraad woningen naar eigendom, maatwerk voor BZK: DAEB-splitsing en mutaties en statusontwikkelingen, Bouwvergunningen, Inkomen van huishoudens, Woonlasten) |
| Nieuwbouw per gemeente | [nieuwbouw.html](https://josephinelinders.nl/nieuwbouw.html) | Wat er is opgeleverd, en voor wie: nieuwe woningen en niet-woningen per jaar, eigendom bij oplevering, soort gebouw naar bouwjaar en per COROP-gebied de betaalbaarheid en de bewoners; de laatste drie jaar en het lopende jaar. | CBS (Levensloop van woningen en niet-woningen, maatwerk voor BZK: mutaties en statusontwikkelingen, Nieuwbouw en transformaties), BAG (via de BAG-werkbank) |
| Nog geen eigen voordeur | [eigenvoordeur.html](https://josephinelinders.nl/eigenvoordeur.html) | Het woningtekort van dichtbij: wie in een gemeente een woning deelt of bij de ouders woont, van wie de gedeelde woningen zijn, hoe oud de thuiswonenden zijn en of het meer wordt. | CBS (Particuliere huishoudens naar woonruimte, Bewoonde woonruimten, Woningvoorraad naar bewoning, Bewoonde woningen, Personen in huishoudens), Volkshuisvesting Nederland (landelijke berekening woningtekort) |
| **Werkbank (buiten de Iv3-indeling)** | | | |
| Eigen lijst op de kaart | [eigenlijst.html](https://josephinelinders.nl/eigenlijst.html) | Hoe ziet een eigen lijst van de gemeente, zoals het vastgoed of de grond in eigen beheer, eruit naast de BAG en open data? | BAG, kadastrale kaart (Kadaster), RIVM (energielabels), RCE (rijksmonumenten), Kadaster (gemeentelijke monumenten, Publiekrechtelijke Beperkingen Wkpb), CBS; voorbeeld: Gemeentelijk Vastgoed Amsterdam |

### Dezelfde wijk in vijf instrumenten

Wmo, Jeugdzorg, Schulden, Werk en inkomen, Huishoudens en Woningvoorraad delen de wijk als ingang. Kies je een wijk, dan volgen kop, kerncijfers, kaart en dossier die keuze, en staat de keuze in de link (`#gm=…&wijk=…`). Onder het dossier open je dezelfde wijk in de andere vijf. Bij Werk en inkomen volgen alleen kaart, dossier en tabel: de cijfers per maand, de leefvorm, de re-integratie en het geld bestaan alleen voor de hele gemeente. Elke pagina toont haar eigen laatste jaar; wat alleen voor de hele gemeente bestaat, zegt dat.

## Indicatoren belicht

[indicatoren.html](https://josephinelinders.nl/indicatoren.html) staat naast de instrumenten en is zelf geen instrument. Bij Publieke dienstverlening, Veiligheid, Economie, de Energietransitie, Jeugd, Jongeren in een kwetsbare positie, Schulden en armoede, Werk en inkomen, en Opvang en beschermd wonen staat op een open indicator één regel met de uitkomst voor de gekozen gemeente (bij opvang en beschermd wonen voor de centrumregio); verder rekenwerk hoort bij de instrumenten. Per thema staat welke indicatoren ertoe doen, wat ze zeggen en wat niet, op welk niveau ze bestaan en waar ze staan: in open data (met tabelnummer), bij een ketenpartner of alleen in de eigen registratie van de gemeente. Interne indicatoren verwijzen naar het Gemeentelijk Gegevensmodel (GGM) v2.5.1; een knop zet ze in één uitvraag voor de informatie-afdeling. Ingedeeld naar de Iv3-hoofdtaakvelden, net als de instrumenten, met bovenaan de thema-plank Energietransitie (vijf thema's: uitstoot en opwek, warmte en woningen, utiliteit en eigen vastgoed, net en ruimte, regie en middelen; elk thema verwijst naar de energie-instrumenten), omdat de Iv3 geen taakveld voor energie kent; nu verder uitgewerkt: Publieke dienstverlening, Inkoop en maatschappelijk verantwoord opdrachtgeven (MVOI), Veiligheid, Economie, Wmo, Jeugd, Jongeren in een kwetsbare positie (JIKP), huiselijk geweld en kindermishandeling, Schulden en armoede, Werk en inkomen, maatschappelijke opvang en beschermd wonen, en Wonen. Bronnen van de indicatoren: CBS (StatLine), RIVM, waarstaatjegemeente.nl, Iv3-informatievoorschrift 2025, Regeling beleidsindicatoren (BBV), Impactmonitor huiselijk geweld en kindermishandeling, Centrale Monitor van het Jeugdstelsel, Monitor Dakloosheid (CBS), DUO, open data van de politie (data.politie.nl).

[nogniet.html](https://josephinelinders.nl/nogniet.html), "Wat je nog niet kunt opzoeken": tien gewone vragen over een gemeente waarvoor geen landelijk openbaar cijfer per gemeente is gevonden, met per vraag wie het antwoord wel heeft en welke pagina wel iets laat zien. Ingang via Indicatoren belicht. Geen cijfers per gemeente; twee keer per jaar opnieuw nagezocht.

## Registraties belicht

*Inzicht in de datakwaliteit van registraties.* [registraties.html](https://josephinelinders.nl/registraties.html) staat naast de instrumenten en Indicatoren belicht. Het toont per registratie de signalen uit open data dat de registratie zichzelf tegenspreekt, lang onderweg blijft of waarden bevat die opvallen, per gemeente en per object. Eerste uitwerking: [Kwaliteit van de BAG](https://josephinelinders.nl/bagkwaliteit.html), op basis van de BAG-GeoPackage van het Kadaster (PDOK, CC0) en, voor panden die in de BGT ontbreken of er na de sloop nog in staan, het BAG 2.0 Extract en de BGT (PDOK, CC0), met per signaal de adressen en een link naar de BAG-viewer. Een signaal is een vraag, geen oordeel; de pagina is geen authentieke BAG.

Tweede uitwerking: [BAG-werkbank](https://josephinelinders.nl/bagwerkbank.html), alle adressen en gebouwen van een gemeente als lijst, om mee te onderzoeken, te koppelen en te controleren: per adres de BAG-ID's van adres, object en pand, status, gebruiksdoel, oppervlakte, bouwjaar, wijk en buurt (CBS-indeling) en coördinaten, als CSV voor Excel of om te koppelen. De lijsten per gemeente worden maandelijks doorgerekend uit dezelfde BAG-GeoPackage en staan in een aparte repository ([bag-werkbank](https://github.com/JosephinaL/bag-werkbank)), zodat de geschiedenis van deze repository niet elke maand met honderden megabytes groeit. Afgeleid bestand, geen authentieke BAG. Uit dezelfde GeoPackage staat daar per gemeente ook een klein bouwbestand (`bouw/`): de panden in de bouwstroom met hun vlak en verblijfsobjecten, waar [Bouwstroom](https://josephinelinders.nl/bouwstroom.html) sinds versie 2.0 uit leest. Sinds versie 0.2 ook als zip in GGM-vorm: per GGM-tabel (v2.5.1, 99 Kern › BAG) een CSV met de tabel- en kolomnamen uit het model, relaties als BAG-ID of CBS-code van het doel, plus koppeltabel en leesmij. Alleen namen overgenomen, geen toetsing aan het GGM.

[gegevensmodel.html](https://josephinelinders.nl/gegevensmodel.html), "Het gegevensmodel als ingang": per entiteit van het GGM welke instrumenten haar vullen (op dezelfde sleutel of als telling van hetzelfde begrip), welke download of welk invoercontract in GGM-vorm bestaat en welke kaarten van Indicatoren belicht haar attributen noemen; plus wat het GGM niet dekt. Gebouwd met een script dat elke naam toetst aan het model; geen koppeling van Iv3-taakvelden aan het GGM.

Derde uitwerking: [Levensloop van de bouw](https://josephinelinders.nl/levensloop.html), hoe de BAG de stappen van vergunning tot ingebruikname bijhoudt: per gemeente welke stappen worden geregistreerd (vergund, bouw gestart, niet ingemeten, in gebruik), hoe lang elke stap in de registratie duurt, hoe het bouwjaar bij de vergunning zich verhoudt tot de ingebruikname, en welke panden twee jaar of langer op dezelfde stap staan, met een link naar de BAG-viewer. Op basis van het BAG 2.0 Extract met historie (PDOK, CC0), panden met een bouwvergunning vanaf 2016, per gemeente naast Nederland. Het gaat om registratietijd, niet om bouwtijd: de datum van een stap is bijna altijd de dag van registreren.

Vierde uitwerking, op een eigen plank Aanbestedingen: [Aanbestedingen in TenderNed](https://josephinelinders.nl/tenderned.html), wat een gemeente in TenderNed aankondigt, via welk platform (TenderNed zelf, Mercell, een inhuurplatform), en welke velden daardoor gevuld zijn of ontbreken: gunningscriterium, aantal inschrijvingen, gunningswaarde, mkb-kenmerk. Met de lijst van aankondigingen en een link naar TenderNed. Op basis van de open datasets van TenderNed (CC0, data-eigenaar PIANOo), 2024 tot 1 oktober 2026, per gemeente naast alle gemeenten samen. Het gaat over de registratie, niet over de inkoop; namen van winnaars en contactpersonen staan niet op de pagina.

Vijfde uitwerking, op de plank Adressen en gebouwen: [De energielabelregistratie](https://josephinelinders.nl/labelregistratie.html), hoeveel gebouwen een energielabel hebben en wat je daarmee kunt zeggen: per gemeente het aandeel woningen en andere gebouwen met een label, per bouwperiode en functie, naast Nederland; wat er sinds 1 juli 2022 bij kwam en verdween; panden met uiteenlopende labels; en twee signalen met een lijst en een link naar de BAG-viewer (meer labels dan verblijfsobjecten; label afgegeven terwijl het pand in de BAG nog niet in gebruik is). Op basis van de labels per pand van het RIVM (afgeleid van EP-Online, RVO) en de BAG, vooraf geteld in `bag-werkbank/label/`. Het gaat over de registratie, niet over de energieprestatie: de pagina toont nergens welk label een gebouw heeft.

Zesde uitwerking, op een eigen plank Wegen en verkeer: [De verkeersbordenregistratie](https://josephinelinders.nl/verkeersborden.html), hoe actueel het landelijke bestand van verkeersborden van NDW is: per gemeente wanneer de borden het laatst zijn gezien (2022 of eerder, 2023, 2024 of later) en hoeveel de wegbeheerder zelf heeft gecontroleerd, voor borden langs wegen van de gemeente (wegbeheerder volgens het Nationaal Wegenbestand) en alle borden binnen de gemeente, naast Nederland; met twee signalen (bordcode onbekend, wegvak niet meer in het NWB). Op basis van verkeersborden actueel beeld (NDW, CC0) en het NWB in de dienst maximum_snelheden_wegen van Rijkswaterstaat, vooraf geteld per gemeente. Het gaat over het bestand, niet over de borden op straat.

## Werkwijze

Vier lagen:

1. **Skelet:** BAG en CBS-buurten en -wijken als verbindende sleutel.
2. **Open domeindata:** energie (RIVM; verbruik en verwarming per buurt: CBS), erfgoed (RCE), onderwijs (DUO), financiën (Iv3), jeugd, Veilig Thuis, Wmo, schulden, werk en inkomen, bevolking en wonen (CBS), inburgering en studenten (DUO), vergunningen (gemeenteblad).
3. **Verrijking:** wat alleen de gemeente weet, toegevoegd in de eigen omgeving. Eigen lijst op de kaart is daar het gereedschap voor.
4. **Antwoord:** navolgbaar per object.

Drie principes:

- **Navolgbaar:** elke uitkomst laat zien welke bron, drempel en uitzondering is gebruikt.
- **Onzekerheid zichtbaar:** waar open data tekortschiet, staat dat er.
- **De code gaat naar de data:** lokale gegevens blijven in de browser of de eigen omgeving van de gemeente.

## Techniek

- Elk instrument is één zelfstandig HTML-bestand, zonder buildstap.
- De data komt live uit openbare API's (PDOK, RIVM, RCE, CBS, Officiële bekendmakingen), uit de maandstand van de BAG in de data-repository bag-werkbank (BAG-werkbank, Bouwstroom), of staat inline, zoals bij DUO (onderwijs, inburgering en studenten), waar de API geen verzoeken van andere sites toestaat, en bij Schuldenproblematiek in beeld, dat alleen als download bij een CBS-dashboard bestaat.
- Bron en peildatum staan op elke pagina.
- Gehost via GitHub Pages.

### Eigen gegevens

Label C-kantoren en Eigen lijst op de kaart nemen eigen gegevens van de gemeente op. Daarvoor geldt:

- De lijst wordt in de browser gelezen en niet verstuurd. Er is geen eigen server. Eigen lijst op de kaart bewaart niets: sluit je de pagina, dan is de lijst weg. Label C-kantoren onthoudt de lijst per gemeente in je eigen browser, tot je hem leegmaakt.
- Label C-kantoren neemt per pand een status op. Vrijgesteld en voldoet wijzigen de uitkomst; aangeschreven, in behandeling en niet beoordeeld zijn alleen een aantekening. Het percentage label C of beter blijft op open data, op vrijgestelde panden na: die vallen uit de plicht.
- Sinds versie 1.7 heeft Label C-kantoren ook een GGM-invoercontract: een extract uit een datawarehouse op het Gemeentelijk Gegevensmodel (v2.5.1) met de BAG-sleutel en de toezichtszaak (zaak, zaaktype, laatste status, uitkomst, uitvoerende instantie), van een gemeente of omgevingsdienst. Elke zaak wordt naar een status vertaald; bij meer zaken per pand telt de nieuwste; een onbekende uitkomst wordt nooit een uitzondering. Alleen kolomnamen overgenomen, geen toetsing aan het GGM.
- Eigen lijst op de kaart stuurt alleen adressen, BAG-ID's en kadastrale aanduidingen als zoekvraag naar PDOK, om ze in de BAG en op de kadastrale kaart te vinden; voor het perceel onder elk object vraagt ze de kadastrale kaart op per vak van ongeveer 150 bij 220 meter. Dat staat op de pagina.
- Met het GGM-invoercontract (kolomnamen uit GGM v2.5.1, domein Vastgoed, met KADASTRALEONROERENDEZAAK) gaan alleen BAG-ID's en kadastrale aanduidingen naar buiten, geen adressen.
- In Eigen lijst op de kaart staat een beveiligingsregel (Content-Security-Policy) die de verbindingen beperkt tot `api.pdok.nl`, `data.rivm.nl` en de bezoekerstelling GoatCounter (alleen bezoek, geen lijstgegevens). Zo is na te gaan welke diensten de pagina kan bereiken.
- Een controle vooraf stopt lijsten met persoonsgegevens (namen, BSN, contactgegevens, cliënten of bewoners) voordat er iets wordt opgezocht. De pagina is bedoeld voor lijsten zonder persoonsgegevens, zoals het eigen vastgoed.

## Gebruik

© Josephine Linders. Linken, citeren en screenshots gebruiken mag, met vermelding van de pagina en de bron van de cijfers. De pagina's kopiëren, aanpassen of elders publiceren alleen na overleg, via [Samenwerken](https://josephinelinders.nl/#samenwerken).

Een directe link naar je eigen gemeente werkt met `#gm=` en de gemeentecode, bijvoorbeeld `schulden.html#gm=0518` voor 's-Gravenhage.

Fout gezien of een cijfer dat je niet herkent? Meld het via de knop onder de cijfers op de pagina, via [Samenwerken](https://josephinelinders.nl/#samenwerken) of via [Issues](https://github.com/josephinal/josephinal.github.io/issues).

## Bronnen en licenties

Deze gebruiksregel geldt voor de pagina's zelf: opbouw, code, teksten en rekenwijze. De gebruikte data valt onder de licenties van de bronhouders, met naamsvermelding op de pagina:

- Kadaster/BZK (BAG, PDOK): CC0
- KOOP (Officiële bekendmakingen): CC0
- CBS (Statline, Kerncijfers wijken en buurten, Iv3): CC-BY 4.0; CBS Schuldenproblematiek in beeld (aanvullend statistisch onderzoek): overnemen met het CBS als bron
- RIVM (energielabels, afgeleid uit EP-Online van RVO) en Rijksdienst voor het Cultureel Erfgoed
- DUO: CC-BY; WI 2021-inburgeringsdata: door DUO vrij van auteursrechten verklaard, met DUO als bron vermeld
- Politie (open data via data.politie.nl en de dataset voor derden van het CBS): CC BY 4.0
- Gemeente Amsterdam (Gemeentelijk Vastgoed, alleen als voorbeeldlijst): openbaar

## Auteur

**Josephine Linders**, domeinoverstijgende informatieanalyse. De instrumenten zijn op eigen titel gemaakt.
