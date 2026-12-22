# Címkenyomtató

Egyszerű, magyar nyelvű webes címkenyomtató NIIMBOT B2 Pro nyomtatóhoz és 50×30 mm-es címkéhez.
iPhone-on a Bluefy böngészőben fut, mert a Safari nem támogatja a Web Bluetootht.

Témák szerinti sablonokból indul, amelyek szövege, rajza, kerete és betűje átírható. Új sablon a `src/templates.js` fájlba kerülhet.

- `npm install`, majd `npm run build`: elkészíti a `docs` mappa tartalmát
- `npm run serve`: helyi kiszolgáló a 8123-as porton
- `test/mock-bluetooth.js` és `test/flow.js`: szimulált nyomtató és végigpróbálás, a böngésző konzoljába másolva

A nyomtató protokollját a [niimbluelib](https://github.com/MultiMote/niimbluelib) valósítja meg.
