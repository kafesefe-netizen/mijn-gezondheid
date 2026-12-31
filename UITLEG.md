# Mijn Gezondheid: uitleg

## Wat doet de app?
Je voert per dag gezondheidsonderdelen in, zoals een maaltijd, een wandeling, je slaap of je gewicht.
Je bekijkt ze per dag, week of maand. Je kunt ze wijzigen en verwijderen.
De app werkt offline en in het Nederlands en Engels.

## Starten
1. Open de map `mijn-gezondheid` in Visual Studio Code (Bestand > Map openen).
2. Open de terminal (Terminal > Nieuwe terminal).
3. Typ `node server.js` en druk op Enter.
4. Ga in Chrome of Edge naar http://localhost:3000

Stoppen doe je met Ctrl + C in de terminal. `npm install` is niet nodig.

## Waar zit welke eis?
In de beoordeling staat "CR.D": Create, Read en Delete. Wijzigen (Update) hoeft dus niet, maar zit als extra in de app.

| Eis | Waar in de code | Hoe laat je het zien? |
|---|---|---|
| F1 Toevoegen (Create) | `voegItemToe` in `opslag.js` | Vul het formulier in en klik op Opslaan |
| F2 Overzicht (Read) | `berekenPeriode` en `tekenOverzicht` in `app.js` | Kies Dag, Week of Maand |
| F3 Verwijderen (Delete) | `verwijderItem` in `opslag.js` | Klik op Verwijderen bij een item |
| Wijzigen (Update) | `wijzigItem` in `opslag.js` | Klik op Wijzigen bij een item |
| F5 Velden | formulier in `index.html` | Datum, categorie, omschrijving, hoeveelheid met eenheid |
| F6 LocalStorage | `opslag.js` | F12 > Application > Local Storage |
| F7 Installeerbaar | `manifest.json` | Installatie-icoon in de adresbalk |
| F8 Offline | `sw.js` | Zie hieronder |
| F9 Responsive | `@media` onderaan `style.css` | F12, dan Ctrl + Shift + M |
| F10 Semantische HTML | `header`, `main`, `section`, `form`, `footer`, `time` in `index.html` | Open `index.html` |
| Omrekenen (B7) | `urenNaarMinuten`, `minutenNaarUren` en `kcalNaarKj` in `rekenen.js` | Voer 1,5 uur en 30 min beweging in: het totaal is 2 uur |
| Optellen en grafiek (B7) | `berekenTotaalPerDag` in `rekenen.js`, `tekenGrafiek` in `app.js` | Kies Week of Maand |
| F11 Taalswitch | `talen.js` en `toonTaal` in `app.js` | Knop rechtsboven |

## Offline laten zien
1. Open de app terwijl de server draait en ververs de pagina een keer.
2. Druk op F12, ga naar **Network** (Netwerk) en kies **Offline** in plaats van "No throttling".
3. Ververs de pagina. De app opent nog steeds en je kunt gewoon gegevens invoeren.

## Welk bestand doet wat?
| Bestand | Taak |
|---|---|
| `server.js` | Stuurt de bestanden naar de browser (alleen nodig om de app op je laptop te openen) |
| `public/index.html` | De opbouw van de pagina |
| `public/style.css` | Het uiterlijk |
| `public/talen.js` | Alle teksten in het Nederlands en Engels |
| `public/opslag.js` | Opslaan, ophalen, wijzigen en verwijderen in LocalStorage |
| `public/rekenen.js` | Omrekenen, totalen en gemiddelden |
| `public/app.js` | Formulier, overzicht en knoppen |
| `public/sw.js` | Service worker: zorgt dat de app offline opent |
| `public/manifest.json` | Naam, icoon en kleuren, zodat je de app kunt installeren |

## Wat gebeurt er als je op Opslaan klikt?
1. `app.js` haalt de waarden uit het formulier en maakt er een item van.
2. `voegItemToe` geeft het item een eigen id en zet het in de lijst.
3. `bewaarItems` maakt tekst van de lijst en zet die in LocalStorage.
4. `tekenOverzicht` tekent het overzicht opnieuw.

Zo ziet een item eruit:

    { "id": 1798547160000, "datum": "2026-12-29", "categorie": "voeding",
      "omschrijving": "Boterham met kaas", "hoeveelheid": 250, "eenheid": "kcal" }

## Vragen die je kunt krijgen
**Waar staat het JavaScript?**
In de bestanden die op `.js` eindigen. Onderaan `index.html` worden ze geladen met `<script src="...">`.

**Hoe werkt de grafiek?**
`berekenTotaalPerDag` telt per dag alles op. De hoogste dag krijgt een staaf van 100% hoog.
De andere staven zijn een percentage daarvan: `dag.totaal / hoogste * 100`. Het is dus een CSS-grafiek.

**Waarom reken je uren om naar minuten?**
Je kunt beweging invoeren in uren of minuten. Je kunt pas optellen als alles dezelfde eenheid heeft.

**Wat doet `reduce`?**
Die loopt door een lijst en telt alles bij elkaar op tot 1 getal. De `0` achteraan is het begingetal.

**Wat is DOM-manipulatie?**
Met JavaScript de pagina aanpassen. Bijvoorbeeld `document.createElement("li")` maakt een regel en
`appendChild` zet hem op de pagina.

**Wat is CRUD?**
Create, Read, Update, Delete: toevoegen, bekijken, wijzigen, verwijderen. Alle vier staan in `opslag.js`.

**Waarom heeft elk item een id?**
Twee items kunnen precies dezelfde tekst hebben. Met het id weet de app welke je bedoelt.

**De eis zegt "geen server nodig". Waarom is er dan server.js?**
De server bewaart geen gegevens. Hij geeft alleen de bestanden aan de browser. Een service worker
werkt namelijk niet als je index.html dubbelklikt; dat mag alleen via HTTPS of localhost.

**Wat maakt dit een PWA?**
Een manifest, een service worker, en een veilige verbinding (HTTPS of localhost).

**Wat is het verschil tussen de cache en LocalStorage?**
In de cache staan de bestanden van de app. In LocalStorage staan de gegevens die ik invoer.

**Hoe werkt de taalswitch?**
Elke tekst heeft een naam, zoals `data-tekst="datum"`. `toonTaal` zoekt die naam op in `talen.js`
en zet de tekst van de gekozen taal neer. De keuze staat ook in LocalStorage.

**Hoe werkt responsive?**
Op een telefoon staat alles onder elkaar. Vanaf 800 pixels breed zet `@media` het formulier links
en het overzicht rechts.

**Wat is een nadeel van LocalStorage?**
De gegevens staan alleen in deze browser en zijn weg als je de browsergegevens wist.

## Zelf oefenen
- Voeg in `index.html` en `talen.js` een categorie "Water" toe. Zet hem ook in `STANDAARD_EENHEID` in `app.js`.
- Verander in `style.css` de kleur van de header.
- Zet `console.log(item)` in het submit-stuk van `app.js` en kijk in de console (F12).
