// Een kleine webserver in Node.js.
// Hij doet maar 1 ding: de bestanden uit de map "public" naar de browser sturen.

const http = require("http");
const fs = require("fs");
const path = require("path");

const POORT = 3000;
const MAP = path.join(__dirname, "public");

// Zo weet de browser wat voor soort bestand hij krijgt
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
};

const server = http.createServer((vraag, antwoord) => {
  // Welk bestand wil de browser hebben? Bij "/" sturen we index.html
  let adres = new URL("http://localhost" + vraag.url).pathname;
  if (adres === "/") adres = "/index.html";

  fs.readFile(path.join(MAP, adres), (fout, inhoud) => {
    if (fout) {
      antwoord.writeHead(404);
      antwoord.end("Niet gevonden");
      return;
    }
    antwoord.writeHead(200, { "Content-Type": TYPES[path.extname(adres)] || "text/plain" });
    antwoord.end(inhoud);
  });
});

server.listen(POORT, "localhost", () => {
  console.log("De app draait op http://localhost:" + POORT);
});
