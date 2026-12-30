// Alles wat met LocalStorage te maken heeft staat in dit bestand.
// In LocalStorage past alleen tekst. Daarom:
//   JSON.stringify = van lijst naar tekst (bij opslaan)
//   JSON.parse     = van tekst naar lijst (bij ophalen)

const SLEUTEL = "gezondheidsitems";

// READ: alle items ophalen. Is er nog niets? Dan een lege lijst.
function haalItemsOp() {
  return JSON.parse(localStorage.getItem(SLEUTEL)) || [];
}

function bewaarItems(items) {
  localStorage.setItem(SLEUTEL, JSON.stringify(items));
}

// CREATE: een nieuw item achteraan in de lijst zetten
function voegItemToe(item) {
  const items = haalItemsOp();
  item.id = Date.now(); // de tijd in milliseconden, zo krijgt elk item een eigen nummer
  items.push(item);
  bewaarItems(items);
}

// UPDATE: het item met dit id vervangen door de nieuwe versie
function wijzigItem(id, nieuwItem) {
  nieuwItem.id = id;
  const items = haalItemsOp().map((item) => (item.id === id ? nieuwItem : item));
  bewaarItems(items);
}

// DELETE: alle items bewaren, behalve het item met dit id
function verwijderItem(id) {
  const items = haalItemsOp().filter((item) => item.id !== id);
  bewaarItems(items);
}
