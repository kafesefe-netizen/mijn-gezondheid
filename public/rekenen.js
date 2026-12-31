// Alle rekenfuncties van de app. Ze doen niets met het scherm:
// er gaat iets in, er komt een antwoord uit. Zo kun je ze overal hergebruiken.

// ---------- Omrekenen (conversies) ----------
function urenNaarMinuten(uren) {
  return uren * 60;
}

function minutenNaarUren(minuten) {
  return minuten / 60;
}

function kcalNaarKj(kcal) {
  return kcal * 4.184; // 1 kcal = 4,184 kJ
}

// ---------- Optellen (data-aggregatie) ----------
// Hoeveel telt 1 item mee? Voeding tellen we in kcal, beweging en slaap in minuten.
// Past de eenheid niet bij de categorie (zoals 2 kg voeding), dan telt het item niet mee.
function waardeVanItem(item) {
  if (item.categorie === "voeding") {
    return item.eenheid === "kcal" ? item.hoeveelheid : 0;
  }
  if (item.eenheid === "uur") return urenNaarMinuten(item.hoeveelheid);
  if (item.eenheid === "min") return item.hoeveelheid;
  return 0;
}

// Telt alle items van 1 categorie bij elkaar op
function berekenTotaal(items, categorie) {
  return items
    .filter((item) => item.categorie === categorie)
    .reduce((totaal, item) => totaal + waardeVanItem(item), 0);
}

// Geeft voor elke dag het totaal, bijvoorbeeld [{ datum: "2026-12-29", totaal: 45 }, ...]
function berekenTotaalPerDag(items, categorie, dagen) {
  return dagen.map((datum) => ({
    datum: datum,
    totaal: berekenTotaal(items.filter((item) => item.datum === datum), categorie),
  }));
}

// Gemiddelde van alleen de dagen waarop iets is ingevuld
function berekenGemiddelde(totalenPerDag) {
  const ingevuld = totalenPerDag.filter((dag) => dag.totaal > 0);
  if (ingevuld.length === 0) return 0;
  const som = ingevuld.reduce((totaal, dag) => totaal + dag.totaal, 0);
  return som / ingevuld.length;
}
