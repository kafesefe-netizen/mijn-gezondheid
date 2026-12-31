// ---------- 1. Onderdelen van de pagina ----------
const formulier = document.querySelector("#formulier");
const kopFormulier = document.querySelector("#kop-formulier");
const datum = document.querySelector("#datum");
const categorie = document.querySelector("#categorie");
const omschrijving = document.querySelector("#omschrijving");
const hoeveelheid = document.querySelector("#hoeveelheid");
const eenheid = document.querySelector("#eenheid");
const annuleren = document.querySelector("#annuleren");

const periode = document.querySelector("#periode");
const overzichtdatum = document.querySelector("#overzichtdatum");
const periodetekst = document.querySelector("#periodetekst");
const samenvatting = document.querySelector("#samenvatting");
const grafiekkeuze = document.querySelector("#grafiekkeuze");
const grafiekblok = document.querySelector("#grafiekblok");
const grafiek = document.querySelector("#grafiek");
const grafiekLeeg = document.querySelector("#grafiek-leeg");
const lijst = document.querySelector("#lijst");
const leeg = document.querySelector("#leeg");

const taalknop = document.querySelector("#taalknop");
const statusTekst = document.querySelector("#status");

// Welke eenheid hoort meestal bij welke categorie?
const STANDAARD_EENHEID = {
  voeding: "kcal",
  beweging: "min",
  slaap: "uur",
  gewicht: "kg",
  overig: "aantal",
};

let taal = localStorage.getItem("taal") || "nl";
let bewerkId = null; // null = nieuw item, anders het id van het item dat je wijzigt

// ---------- 2. Datums ----------
// Maakt van een datum een tekst zoals "2026-12-29"
function datumAlsTekst(d) {
  const maand = String(d.getMonth() + 1).padStart(2, "0");
  const dag = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + maand + "-" + dag;
}

// Maakt van "2026-12-29" weer een datum
function tekstAlsDatum(tekst) {
  return new Date(tekst + "T00:00");
}

// Maakt een datum leesbaar in de gekozen taal, zoals "di 29 dec"
function leesbareDatum(tekst) {
  const landcode = taal === "nl" ? "nl-NL" : "en-GB";
  return tekstAlsDatum(tekst).toLocaleDateString(landcode, {
    weekday: "short", day: "numeric", month: "short",
  });
}

// Geeft de eerste en laatste dag van de gekozen dag, week of maand
function berekenPeriode() {
  const begin = tekstAlsDatum(overzichtdatum.value);
  const eind = tekstAlsDatum(overzichtdatum.value);

  if (periode.value === "week") {
    // getDay() geeft 0 voor zondag. Wij laten de week op maandag beginnen.
    const dagenNaMaandag = (begin.getDay() + 6) % 7;
    begin.setDate(begin.getDate() - dagenNaMaandag);
    eind.setTime(begin.getTime());
    eind.setDate(eind.getDate() + 6);
  }
  if (periode.value === "maand") {
    begin.setDate(1);
    eind.setMonth(eind.getMonth() + 1, 0); // dag 0 = laatste dag van de maand ervoor
  }
  return { begin: datumAlsTekst(begin), eind: datumAlsTekst(eind) };
}

// Geeft alle dagen van begin tot en met eind in een lijst
function dagenTussen(begin, eind) {
  const dagen = [];
  const d = tekstAlsDatum(begin);
  while (datumAlsTekst(d) <= eind) {
    dagen.push(datumAlsTekst(d));
    d.setDate(d.getDate() + 1);
  }
  return dagen;
}

// ---------- 3. Overzicht tekenen ----------
function tekenOverzicht() {
  const { begin, eind } = berekenPeriode();
  periodetekst.textContent =
    begin === eind ? leesbareDatum(begin) : leesbareDatum(begin) + " – " + leesbareDatum(eind);

  // Alleen de items uit deze periode, de nieuwste datum bovenaan
  const items = haalItemsOp()
    .filter((item) => item.datum >= begin && item.datum <= eind)
    .sort((a, b) => b.datum.localeCompare(a.datum) || b.id - a.id);
  const dagen = dagenTussen(begin, eind);

  tekenSamenvatting(items, dagen);
  tekenGrafiek(items, dagen);

  lijst.innerHTML = "";
  for (const item of items) {
    lijst.appendChild(maakItem(item));
  }
  leeg.hidden = items.length > 0;
}

// Schrijft een getal in de gekozen taal: 7,5 (Nederlands) of 7.5 (Engels)
function getalAlsTekst(getal, decimalen) {
  return getal.toLocaleString(taal, { maximumFractionDigits: decimalen });
}

// Maakt van een waarde een leesbare tekst, zoals "250 kcal", "45 min" of "7,5 uur"
function waardeAlsTekst(categorie, waarde) {
  const t = TEKSTEN[taal];
  if (categorie === "voeding") return getalAlsTekst(waarde, 0) + " " + t.kcal;
  if (waarde < 60) return getalAlsTekst(waarde, 0) + " " + t.min;
  return getalAlsTekst(minutenNaarUren(waarde), 1) + " " + t.uur;
}

// De vier vakjes met totalen
function tekenSamenvatting(items, dagen) {
  const t = TEKSTEN[taal];
  const kcal = berekenTotaal(items, "voeding");
  const beweging = berekenTotaal(items, "beweging");
  const slaap = berekenGemiddelde(berekenTotaalPerDag(items, "slaap", dagen));
  // De nieuwste staat bovenaan, dus find geeft het laatst ingevoerde gewicht
  const gewicht = items.find((item) => item.categorie === "gewicht" && item.eenheid === "kg");

  const vakjes = [
    { naam: t.voeding, waarde: waardeAlsTekst("voeding", kcal), extra: getalAlsTekst(kcalNaarKj(kcal), 0) + " kJ" },
    { naam: t.beweging, waarde: waardeAlsTekst("beweging", beweging), extra: t.totaal },
    { naam: t.slaap, waarde: waardeAlsTekst("slaap", slaap), extra: t.gemiddeld },
    { naam: t.gewicht, waarde: gewicht ? getalAlsTekst(gewicht.hoeveelheid, 1) + " kg" : "–", extra: t.laatste },
  ];

  samenvatting.innerHTML = "";
  for (const vakje of vakjes) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${vakje.naam}</span><strong>${vakje.waarde}</strong><small>${vakje.extra}</small>`;
    samenvatting.appendChild(li);
  }
}

// Staafgrafiek met CSS: elke dag is een staaf, de hoogte is een percentage van de hoogste dag
function tekenGrafiek(items, dagen) {
  grafiekblok.hidden = dagen.length === 1; // bij 1 dag valt er niets te vergelijken

  const keuze = grafiekkeuze.value;
  const totalen = berekenTotaalPerDag(items, keuze, dagen);
  const hoogste = Math.max(...totalen.map((dag) => dag.totaal));

  grafiek.innerHTML = "";
  grafiek.hidden = hoogste === 0;
  grafiekLeeg.hidden = hoogste > 0;
  if (hoogste === 0) return;

  grafiek.className = periode.value; // week of maand, voor de opmaak in style.css
  for (const dag of totalen) {
    const tekst = waardeAlsTekst(keuze, dag.totaal);
    const li = document.createElement("li");
    li.title = leesbareDatum(dag.datum) + ": " + tekst; // zie je als je de muis erop houdt
    li.innerHTML = `
      <span class="staafwaarde">${dag.totaal > 0 ? tekst : ""}</span>
      <div class="staaf" style="height: ${(dag.totaal / hoogste) * 100}%"></div>
      <span class="staafdag">${tekstAlsDatum(dag.datum).getDate()}</span>
    `;
    grafiek.appendChild(li);
  }
}

// Maakt 1 regel voor in de lijst
function maakItem(item) {
  const t = TEKSTEN[taal];
  const li = document.createElement("li");
  li.className = item.categorie; // voor het kleurtje in style.css
  li.innerHTML = `
    <div>
      <strong></strong>
      <p>${t[item.categorie]} · <time datetime="${item.datum}">${leesbareDatum(item.datum)}</time></p>
    </div>
    <span class="hoeveel">${getalAlsTekst(item.hoeveelheid, 2)} ${t[item.eenheid]}</span>
    <div class="knoppen">
      <button type="button" class="rustig wijzig">${t.wijzigen}</button>
      <button type="button" class="rustig verwijder">${t.verwijderen}</button>
    </div>
  `;
  // textContent: wat de gebruiker typt wordt altijd tekst en nooit code
  li.querySelector("strong").textContent = item.omschrijving;

  li.querySelector(".wijzig").addEventListener("click", () => startWijzigen(item));
  li.querySelector(".verwijder").addEventListener("click", () => {
    if (!confirm(t.zeker)) return;
    verwijderItem(item.id);
    if (bewerkId === item.id) maakFormulierLeeg();
    tekenOverzicht();
  });
  return li;
}

// ---------- 4. Formulier ----------
formulier.addEventListener("submit", (event) => {
  event.preventDefault(); // anders ververst de browser de pagina

  const item = {
    datum: datum.value,
    categorie: categorie.value,
    omschrijving: omschrijving.value.trim(),
    hoeveelheid: Number(hoeveelheid.value),
    eenheid: eenheid.value,
  };
  if (item.omschrijving === "") {
    omschrijving.value = "";
    omschrijving.reportValidity(); // alleen spaties telt niet
    return;
  }

  if (bewerkId === null) {
    voegItemToe(item);
  } else {
    wijzigItem(bewerkId, item);
  }

  overzichtdatum.value = item.datum; // zo zie je het item meteen in het overzicht
  maakFormulierLeeg();
  tekenOverzicht();
});

// Zet de gegevens van een bestaand item in het formulier
function startWijzigen(item) {
  bewerkId = item.id;
  datum.value = item.datum;
  categorie.value = item.categorie;
  omschrijving.value = item.omschrijving;
  hoeveelheid.value = item.hoeveelheid;
  eenheid.value = item.eenheid;
  toonFormulierkop();
  kopFormulier.scrollIntoView();
  omschrijving.focus();
}

function maakFormulierLeeg() {
  bewerkId = null;
  omschrijving.value = "";
  hoeveelheid.value = "";
  toonFormulierkop();
}

function toonFormulierkop() {
  kopFormulier.textContent = TEKSTEN[taal][bewerkId === null ? "toevoegen" : "wijzigen"];
  annuleren.hidden = bewerkId === null;
}

annuleren.addEventListener("click", maakFormulierLeeg);

categorie.addEventListener("change", () => {
  eenheid.value = STANDAARD_EENHEID[categorie.value];
});

// ---------- 5. Dag, week of maand kiezen ----------
periode.addEventListener("change", tekenOverzicht);
grafiekkeuze.addEventListener("change", tekenOverzicht);
overzichtdatum.addEventListener("change", () => {
  if (!overzichtdatum.value) overzichtdatum.value = datumAlsTekst(new Date());
  tekenOverzicht();
});

// ---------- 6. Taal ----------
function toonTaal() {
  const t = TEKSTEN[taal];
  document.documentElement.lang = taal;
  document.title = t.titel;

  // Elk element met data-tekst krijgt de tekst in de gekozen taal
  for (const element of document.querySelectorAll("[data-tekst]")) {
    element.textContent = t[element.dataset.tekst];
  }
  taalknop.textContent = t.andereTaal;

  // Namen voor schermlezers
  eenheid.setAttribute("aria-label", t.eenheid);
  periode.setAttribute("aria-label", t.periode);
  overzichtdatum.setAttribute("aria-label", t.datum);

  toonFormulierkop();
  toonStatus();
  tekenOverzicht();
}

taalknop.addEventListener("click", () => {
  taal = taal === "nl" ? "en" : "nl";
  localStorage.setItem("taal", taal);
  toonTaal();
});

// ---------- 7. Online of offline ----------
function toonStatus() {
  statusTekst.textContent = navigator.onLine ? TEKSTEN[taal].online : TEKSTEN[taal].offline;
}
window.addEventListener("online", toonStatus);
window.addEventListener("offline", toonStatus);

// ---------- 8. De app starten ----------
datum.value = datumAlsTekst(new Date());
overzichtdatum.value = datum.value;
toonTaal();

// De service worker zorgt dat de app offline werkt (zie sw.js)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
