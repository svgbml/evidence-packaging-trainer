# Sporen Verpakken

Oefen welk spoor in welke verpakking gaat, en waarom. Je krijgt een verzonnen voorwerp, vult het sporenetiket in en ziet meteen wat goed was, met uitleg en bron.

*English: practise which evidence goes in which packaging, and why. Every answer comes with an explanation and a source. Use the English button at the top right.*

![Een voorwerp met de verpakkingen en het ingevulde etiket](docs/inpakken.png)

**Alle zaken zijn verzonnen. Dit is oefenmateriaal, geen werkinstructie.**

## Gebruiken

1. Download `Evidence-Packaging-Trainer.html` bij [Releases](../../releases/latest).
2. Dubbelklik op het bestand. Het opent in je browser.
3. Kies bovenaan *Inpakken*, *Controleren* of *Opzoeken*.

Installeren is niet nodig.

## Wat het kan

- **Inpakken:** 38 voorwerpen, van een nat bebloed T-shirt tot een telefoon die aan staat. Kies wat je eerst doet, de verpakking, de reden en hoe je het bewaart. Wat fout ging, komt later terug.
- **Vergelijken:** na elk voorwerp kun je door naar een voorwerp waar een andere regel geldt. Een trui met bloed laat je drogen, een trui met benzine juist niet.
- **Controleren:** zoek de fouten in een ingepakt voorwerp, zoals nietjes, een leeg vak op het etiket of een te vol blik. Soms is alles in orde. Een code zoals `C-4821` geeft altijd hetzelfde pakket.
- **Opzoeken:** alle voorwerpen met verpakking, reden, bewaren en bron, met een zoekveld.

![Een ingepakt voorwerp met fouten](docs/controleren.png)

## Waar je op moet letten

- De regels komen uit openbare Amerikaanse en Belgische richtlijnen. Een openbare Nederlandse verpakkingsrichtlijn is niet gevonden. Op stage of in een zaak gaat de instructie van je eigen lab voor.
- Bronnen spreken elkaar soms tegen. Utah accepteert voor brandresten alleen metalen blikken, OSAC ook nylon zakken. De uitleg noemt zulke verschillen.
- Een verpakking is goed als een bron die voor dat voorwerp noemt. Noemt geen bron hem, dan staat dat er apart bij; dat telt niet als goed. Spreken bronnen elkaar tegen, dan telt je keuze als goed en staat het verschil erbij.
- Waarom een verpakking fout is, volgt vaak uit een algemene eigenschap, zoals *hier kan vocht niet uit weg*. Die koppeling is van de maker, net als de foute antwoorden en hoe vaak fouten voorkomen.
- De OSAC-gids is een concept. Van het FBI-handboek zijn twee uitgaven gebruikt, uit 2013 en 2019.
- Getest in Chromium, op computerformaat en telefoonformaat. Niet getest in Firefox en Safari, en niet nagekeken door een forensisch deskundige.

## Internet en updates

Alles gebeurt op je eigen apparaat; ook je resultaten blijven daar. Het programma kijkt hoogstens één keer per dag bij GitHub of er een nieuwe versie is; uitzetten kan bij *Uitleg*. Met *Bijwerken* vervangt het zichzelf in Chrome en Edge. In andere browsers download je zo het nieuwe bestand.

## Bronnen

- [OSAC: Trace Materials Crime Scene Investigation Guide (2020)](https://www.nist.gov/system/files/documents/2020/08/26/CSI_Guide_07302020_ForPublication.pdf)
- [NIST: The Biological Evidence Preservation Handbook, NISTIR 7928 (2013)](https://nvlpubs.nist.gov/nistpubs/ir/2013/NIST.IR.7928.pdf)
- [FBI: Handbook of Forensic Services (2013)](https://ucr.fbi.gov/lab/handbook-of-forensic-services-pdf)
- [FBI: Handbook of Forensic Services (2019)](https://www.fbi.gov/file-repository/handbook-of-forensic-services-pdf.pdf)
- [Ohio BCI: Trace Evidence Packaging Guidelines](https://ohioattorneygeneral.gov/Files/Law-Enforcement/BCI/Laboratory-Division/TE-Packaging-Suggestions)
- [California Department of Justice: Evidence Packaging, A How-To Guide](https://www.oag.ca.gov/sites/all/files/agweb/pdfs/cci/reference/evidence_collection.pdf)
- [NICC: Aanvaardingscriteria overtuigingsstukken (2026)](https://nicc.fgov.be/info/aanvaardingscriteria-overtuigingsstukken/)
- [Utah Bureau of Forensic Services: Evidence Packaging Guide](https://forensicservices.utah.gov/evidence-packaging/)
- [Indianapolis-Marion County: Evidence Submission Guidelines, Firearms (2025)](https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmbp4zhmo26fc07k8zadvotu0)
- [California Highway Patrol: HPM 70.1, hoofdstuk 4 (2024)](https://www.chp.ca.gov/siteassets/policy/hpm/hpm-70.1/hpm-70.1-ch-4_sanitized.pdf)
- [SWGDE: Best Practices for Mobile Device Evidence, v1.2 (2020)](https://www.swgde.org/wp-content/uploads/2023/11/2020-09-17-SWGDE-Best-Practices-for-Mobile-Device-Evidence-Collection-_-Preservation-Handling-and-Acquisition_v1.2.pdf)

## Voor ontwikkelaars

JavaScript in één HTML-bestand, omdat je er dan zonder installatie mee kunt oefenen, ook op een telefoon. Er zijn geen dependencies. `data.js` bevat de voorwerpen, regels en bronnen, `draw.js` tekent de verpakkingen, `text.js` bevat de overige teksten en `app.js` is het scherm. De bestanden die met `kit` beginnen komen uit [tool-starter](https://github.com/svgbml/tool-starter). Het lettertype is [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License, zie `archivo-LICENSE.txt`).

```
node --test       # tests; ze controleren ook alle 10.000 pakketten
node build.js     # maakt dist/Evidence-Packaging-Trainer.html
node look.js      # doet elk voorwerp in een browser en bewaart schermafbeeldingen (heeft Playwright nodig)
```

Een wijziging in `data.js` kan bestaande codes een ander pakket geven.

Nieuwe versie uitbrengen: verhoog `version` in `tool.js`, pas `release-notes.md` aan en start bij *Actions* de workflow *Release*. Die maakt de release en zet het programma op de branch `program`, waar de updater kijkt.
