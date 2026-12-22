// Végigpróbálja az appot a szimulált nyomtatóval. A mock-bluetooth.js után, a kezdőképernyőn kell futtatni.
// Figyelem: üríti az adott böngészőben tárolt korábbi címkéket.
window.flow = async () => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const tick = (ms = 60) => new Promise((r) => setTimeout(r, ms));
  const btn = (t) => $$("button").find((b) => b.textContent.includes(t));
  const click = async (t) => {
    btn(t).click();
    await tick();
  };
  const type = (i, v) => {
    const e = $$(".field input, .field textarea")[i];
    e.value = v;
    e.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const print = async () => {
    mockPrinter.rows = {};
    await click("Nyomtatás,");
    const start = Date.now();
    const done = () => /ok|error/.test($("[role=status]").className) && !btn("Nyomtatás,").disabled;
    while (!done() && Date.now() - start < 15000) await tick(40);
    return [$("[role=status]").textContent, mockPrinter.diff($("canvas")).wrong, mockPrinter.copies, mockPrinter.errors.length];
  };

  localStorage.clear();
  const r = { strayNull: document.body.innerText.includes("null") };
  await click("Lekvár");
  r.templates = $$(".open").length;
  await click("Barack");
  await click("Másik kinézet");
  type(0, "x".repeat(60));
  r.tooLongBlocked = btn("Tovább").disabled && !$(".sticky .error").hidden;
  type(0, "Őszibarack <b>");
  r.okAgain = !btn("Tovább").disabled;
  await click("Tovább");
  $("[aria-label=Több]").click();
  $("[aria-label=Több]").click();
  r.printThree = await print();
  mockPrinter.failWith = 1;
  r.coverOpen = (await print())[0];
  mockPrinter.failWith = 0;
  r.retry = await print();
  await click("Új címke");
  await click("Ajándék");
  await click("Karácsony");
  r.giftWithoutName = [$(".bottom button").textContent, $(".bottom button").disabled];
  type(1, "Boldog karácsonyt!");
  r.giftOnlyMessage = [$(".bottom button").textContent, $(".bottom button").disabled];
  type(1, "");
  type(0, "Zsófi");
  r.giftWithName = btn("Tovább").textContent;
  await click("Tovább");
  r.gift = await print();
  await click("Ugyanez más névvel");
  r.nameCleared = $(".name input").value === "";
  r.chips = $$(".chips button").map((b) => b.textContent);
  type(0, "Bence");
  await click("Tovább");
  r.secondGift = await print();
  await click("Új címke");
  const items = JSON.parse(localStorage.cimkek);
  items[2].date = "2026-01-05";
  localStorage.cimkek = JSON.stringify(items);
  await click("Legutóbbiak");
  r.history = $$(".history li").map((li) => li.querySelector("button").getAttribute("aria-label"));
  $$(".history li")[2].querySelector("button").click();
  await tick();
  r.oldDateOffered = !btn("Mai dátum").hidden;
  await click("Mai dátum");
  r.offerGone = btn("Mai dátum").hidden;
  await click("Módosítás");
  r.date = $("input[type=date]").value;
  history.back();
  await tick();
  history.back();
  await tick();
  r.backTo = $("h1").textContent;
  // Kiindulás egy korábbi címkéből: az eredeti is megmarad.
  $$(".history li")[0].querySelector(".plain").click();
  await tick();
  r.editPrefilled = $(".name input").value;
  type(0, "Lili");
  await click("Tovább");
  r.fromOld = await print();
  r.afterEdit = JSON.parse(localStorage.cimkek).map((l) => l.text);
  // Tizenkettőből tíz látszik, a többi gombnyomásra.
  const many = Array.from({ length: 12 }, (_, i) => ({ ...JSON.parse(localStorage.cimkek)[0], text: `Név ${i + 1}` }));
  localStorage.cimkek = JSON.stringify(many);
  await click("Új címke");
  await click("Legutóbbiak");
  r.shown = $$(".history li").length;
  await click("Régebbiek");
  r.shownAll = [$$(".history li").length, btn("Régebbiek").hidden];
  return r;
};
