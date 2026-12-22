# Címkenyomtató

Egyszerű, magyar nyelvű webes címkenyomtató NIIMBOT B2 Pro nyomtatóhoz és 50×30 mm-es címkéhez.
iPhone-on a Bluefy böngészőben fut, mert a Safari nem támogatja a Web Bluetootht.

Jelenleg csak a próbanyomtató oldal készült el.

- `npm install`, majd `npm run build`: elkészíti a `docs/app.js` fájlt
- `npm run serve`: helyi kiszolgáló a 8123-as porton
- `test/mock-bluetooth.js`: szimulált nyomtató, a böngésző konzoljába másolva használható

A nyomtató protokollját a [niimbluelib](https://github.com/MultiMote/niimbluelib) valósítja meg.
