# Grof ontwerp: Mijn Gezondheid

## 1. Sitemap
De app heeft 1 pagina met 2 onderdelen. Alles staat bij elkaar, zodat je na het invoeren
meteen het resultaat ziet.

    Mijn Gezondheid (index.html)
    ├── Taalknop (Nederlands / Engels)
    ├── Toevoegen (wordt Wijzigen als je een item aanpast)
    └── Overzicht
        ├── Dag
        ├── Week  + grafiek
        └── Maand + grafiek

## 2. Paginastructuur
Mobiel staat alles onder elkaar. Vanaf 800 pixels breed staat Toevoegen links en Overzicht rechts.

| Onderdeel | HTML-element | Inhoud |
|---|---|---|
| Kop | `header` | Titel en taalknop |
| Toevoegen | `section` met `form` | Datum, categorie, omschrijving, hoeveelheid, eenheid, knop Opslaan |
| Overzicht | `section` | Keuze van periode en datum |
| Totalen | `ul` | Voeding (kcal en kJ), beweging, slaap, gewicht |
| Grafiek | `figure` | Staaf per dag voor beweging, slaap of voeding |
| Lijst | `ul` | Items met de knoppen Wijzigen en Verwijderen |
| Onderkant | `footer` | Online of offline |

## 3. Datamodel
Alles staat in LocalStorage onder 2 sleutels.

**`gezondheidsitems`**: een lijst met items. Elk item heeft:

| Veld | Soort | Voorbeeld | Uitleg |
|---|---|---|---|
| `id` | getal | 1798547160000 | Uniek nummer (tijd van invoeren) |
| `datum` | tekst | "2026-12-29" | Jaar-maand-dag |
| `categorie` | tekst | "beweging" | voeding, beweging, slaap, gewicht of overig |
| `omschrijving` | tekst | "Wandelen" | Verplicht, maximaal 60 tekens |
| `hoeveelheid` | getal | 45 | Groter dan 0 |
| `eenheid` | tekst | "min" | kcal, aantal, kg, uur of min |

**`taal`**: tekst, "nl" of "en".

Totalen en gemiddelden worden niet opgeslagen. De app berekent ze elke keer opnieuw uit de items.
