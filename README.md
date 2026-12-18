# Mijn Huisdier

Verzorgspel voor Milou: kies een konijn, cavia of goudhamster, richt het verblijf in en zorg er elke dag voor. Zelfde principe als Mijn Gekko.

- Staand formaat (telefoon/tablet), installeerbaar als app (PWA), werkt offline.
- Echte klok: een speeldag loopt van 7:00 tot 7:00 (overdag 7-17, avond 17-7). Gemiste dagen worden nagespeeld (max 45). Zelf doorklikken kan altijd. `?test` zet de echte klok uit.
- Konijnen en cavia's komen met z'n tweeën (groepsdieren), de hamster alleen (nachtdier: overdag slapen).
- Opslag in de browser: localStorage `huisdier.<soort>.v1` (konijn, cavia, hamster). Sleutels niet hernoemen, anders is de voortgang weg.
- Feiten: LICG-huisdierenbijsluiters konijn (2022), cavia en goudhamster (2024).
- Dieren gaan niet dood; ze worden ziek en worden beter na de dierenarts en als de oorzaak is opgelost.

## Bestanden
- `index.html`, `style.css`: schermen en opmaak (basis gedeeld met Mijn Gekko).
- `data.js`: soorten, verblijven, bodems, spullen, eten, weetjes, ziektes, verschillen, vragen.
- `dieren.js`: getekende dieren (SVG), 3 soorten, 14 kleuren.
- `game.js`: spel, simulatie per nacht, echte klok, expertboek, kosten.
- `manifest.webmanifest`, `sw.js`, `icons/`: installeerbaar en offline. **Bij elke update `CACHE` in `sw.js` ophogen.**

## Online zetten
Repo openbaar maken en GitHub Pages aanzetten (Settings → Pages → branch main, root). Daarna: https://erbi5000.github.io/huisdier/
