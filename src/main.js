import { ICONS } from "./icons.js";
import { FONTS, FRAMES, LAYOUTS, TYPES, drawLabel, todayIso } from "./label.js";
import { CATEGORIES } from "./templates.js";
import { framePreview, heroObject, shelfObject } from "./scenes.js";
import { addToHistory, loadHistory, removeFromHistory } from "./history.js";
import { bluetoothAvailable, client, connect, describeError, isConnected, print } from "./printer.js";

const MAX_COPIES = 20;
const RECENT_COUNT = 10;
const app = document.getElementById("app");

let draft = null;
let copies = 1;
let busy = false;

/** Elem létrehozása; a szövegek mindig szövegként kerülnek be, nem HTML-ként. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

const BACK = "M14 5l-7 7 7 7";

function iconSvg(d) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "glyph");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", d);
  svg.append(path);
  return svg;
}

/** A képernyő összeállítása; a feltételesen kihagyott részek null értékűek lehetnek. */
const show = (...parts) => app.append(...parts.filter(Boolean));

const steps = { tema: renderCategories, sablon: renderTemplates, szoveg: renderEdit, nyomtatas: renderPrint, legutobbi: renderRecent };

const categoryOf = (id) => CATEGORIES.find((c) => c.id === id);

function render() {
  let step = history.state?.step ?? "tema";
  if ((step === "szoveg" || step === "nyomtatas") && !draft) step = "tema";
  app.replaceChildren();
  steps[step]();
  scrollTo(0, 0);
}

function go(step, extra = {}) {
  history.pushState({ step, ...extra }, "");
  render();
}

function goHome() {
  draft = null;
  copies = 1;
  go("tema");
}

const backButton = () =>
  el("button", { className: "back", type: "button", "aria-label": "Vissza", onclick: () => !busy && history.back() }, iconSvg(BACK));

const header = (title, object = null) => el("header", {}, backButton(), el("h1", {}, title), object);

/** A nagy tárgy a polcon, rajta az élő címkével. */
function scene(title, canvas, ...extra) {
  const theme = draft.theme ?? (draft.type === "ajandek" ? "ajandek" : "ures");
  return el(
    "div",
    { className: `scene ${theme === "ajandek" ? "gift" : ""}` },
    backButton(),
    el("h1", { className: "unseen" }, title),
    el("div", { className: "stage" }, heroObject(theme), canvas),
    ...extra,
  );
}

function sampleCanvas(label, placeholder) {
  const canvas = el("canvas", { "aria-hidden": "true" });
  // Az ajándékmintákon mindig látszik egy név, mert az a címke lényege.
  drawLabel(canvas, { ...label, text: label.text || placeholder || (label.type === "ajandek" ? "Zsófi" : "") });
  return canvas;
}

const emptyLabel = { caption: "", text: "", from: "", date: "", icon: "", frame: "nincs", layout: "bal", font: "sima" };
const fromTemplate = ({ name, placeholder, date, ...preset }, theme) => ({
  ...emptyLabel,
  ...preset,
  theme,
  date: date ? todayIso() : "",
});

function renderCategories() {
  const objects = CATEGORIES.map((c) =>
    el(
      "button",
      { type: "button", "aria-label": c.name, onclick: () => go("sablon", { category: c.id }) },
      shelfObject(c.id),
    ),
  );
  const rows = [];
  while (objects.length) rows.push(el("div", { className: "row" }, ...objects.splice(0, 2)));
  show(
    el(
      "header",
      { className: "home" },
      el("h1", {}, "Mi kerül a polcra?"),
      loadHistory().length
        ? el("button", { type: "button", className: "pill", onclick: () => go("legutobbi") }, "Legutóbbiak")
        : null,
    ),
    bluetoothAvailable()
      ? null
      : el("p", { className: "note" }, "Itt csak tervezni lehet. A nyomtatáshoz nyisd meg ezt az oldalt a Bluefy appban."),
    ...rows,
    el("div", { className: "end" }),
  );
}

function renderTemplates() {
  const category = categoryOf(history.state.category) ?? CATEGORIES[0];
  const grid = (templates) =>
    el(
      "div",
      { className: "templates" },
      ...templates.map((template) => {
        const label = fromTemplate(template, category.id);
        return el(
          "button",
          {
            type: "button",
            className: "open",
            onclick: () => {
              draft = { ...label };
              copies = 1;
              go("szoveg");
            },
          },
          sampleCanvas(label, template.placeholder),
          el("span", {}, template.name ?? label.text),
        );
      }),
    );

  // Elöl minden sablon felső sor nélkül, alatta ugyanazok a felirattal.
  const captioned = category.templates.filter((t) => t.caption);
  show(
    header(category.name, shelfObject(category.id, false)),
    grid(category.templates.map((t) => ({ ...t, caption: "" }))),
    captioned.length ? el("h2", {}, "Felirattal") : null,
    captioned.length ? grid(captioned) : null,
    el("div", { className: "end" }),
  );
}

/** Az ajándékcímkéken már használt nevek, a legutóbbival kezdve. */
const knownNames = () =>
  [...new Set(loadHistory().filter((l) => l.type === "ajandek").map((l) => l.text.trim()).filter(Boolean))].slice(0, 8);

const pick = (options) => options[Math.floor(Math.random() * options.length)];

/** Új keret, elrendezés és betű a mostani szöveghez; csak olyat ad, amin a szöveg elfér. */
function shuffleStyle(canvas) {
  const current = `${draft.frame}${draft.layout}${draft.font}`;
  for (let i = 0; i < 40; i++) {
    const style = {
      frame: pick(Object.keys(FRAMES).filter((f) => f !== "nincs")),
      layout: draft.icon ? pick(Object.keys(LAYOUTS)) : draft.layout,
      font: pick(Object.keys(FONTS)),
    };
    if (`${style.frame}${style.layout}${style.font}` === current) continue;
    if (drawLabel(canvas, { ...draft, ...style })) return Object.assign(draft, style);
  }
}

function choices(legend, options, key, onChange, extra = null) {
  return el(
    "fieldset",
    {},
    el("legend", {}, legend),
    el(
      "div",
      { className: `choices ${key}` },
      ...options.map(({ id, name, content }) =>
        el(
          "label",
          { title: name },
          el("input", {
            type: "radio",
            name: key,
            value: id,
            checked: draft[key] === id,
            onchange: () => {
              draft[key] = id;
              onChange();
            },
          }),
          el("span", {}, content ?? name, content ? el("i", { className: key === "frame" ? "unseen" : "" }, name) : null),
        ),
      ),
      ...(extra ? [extra] : []),
    ),
  );
}

function renderEdit() {
  const type = TYPES[draft.type];
  const canvas = el("canvas", { role: "img", "aria-label": "A címke előnézete" });
  const warning = el("p", { className: "note error", hidden: true }, "Ez túl hosszú, nem fér rá a címkére.");
  const next = el("button", { type: "submit", className: "action" }, "Tovább");
  const update = () => {
    const fits = drawLabel(canvas, draft);
    warning.hidden = fits;
    if (draft.type === "ajandek" && !draft.text.trim())
      next.textContent = draft.caption.trim() ? "Tovább név nélkül" : "Írd be a nevet";
    else next.textContent = "Tovább";
    next.disabled = !(draft.text.trim() || draft.caption.trim()) || !fits;
  };

  const form = el(
    "form",
    {
      className: "sheet",
      onsubmit: (e) => {
        e.preventDefault();
        if (!next.disabled) go("nyomtatas");
      },
    },
    ...type.fields.map((f) => {
      const input = el(f.rows ? "textarea" : "input", {
        value: draft[f.id],
        placeholder: f.placeholder,
        maxLength: f.max,
        autocomplete: "off",
        ...(f.rows ? { rows: f.rows } : { enterKeyHint: "done" }),
        oninput: () => {
          draft[f.id] = input.value;
          update();
        },
      });
      const names = f.names ? knownNames() : [];
      return el(
        "div",
        { className: f.names ? "name" : "" },
        el("label", { className: "field" }, f.label, input),
        names.length
          ? el(
              "div",
              { className: "chips" },
              ...names.map((name) =>
                el(
                  "button",
                  {
                    type: "button",
                    onclick: () => {
                      input.value = draft[f.id] = name;
                      update();
                    },
                  },
                  name,
                ),
              ),
            )
          : null,
      );
    }),
  );

  if (type.date) {
    const input = el("input", {
      type: "date",
      value: draft.date || todayIso(),
      hidden: !draft.date,
      "aria-label": "Dátum",
      onchange: () => {
        if (!input.value) input.value = todayIso();
        draft.date = input.value;
        update();
      },
    });
    form.append(
      el(
        "div",
        { className: "date" },
        el(
          "label",
          { className: "check" },
          el("input", {
            type: "checkbox",
            checked: !!draft.date,
            onchange: (e) => {
              input.hidden = !e.target.checked;
              if (e.target.checked) input.value = todayIso();
              draft.date = e.target.checked ? input.value : "";
              update();
            },
          }),
          "Dátum a címkén",
        ),
        input,
      ),
    );
  }
  const named = (options) => Object.entries(options).map(([id, o]) => ({ id, name: o.name ?? o }));
  const looks = el("div", { className: "looks" });
  const details = el("details", {}, el("summary", {}, "Rajz és betű választása"));
  const fillLooks = () => {
    const restyle = el(
      "button",
      {
        type: "button",
        onclick: () => {
          shuffleStyle(canvas);
          fillLooks();
          update();
          looks.querySelector("button").focus({ preventScroll: true });
        },
      },
      "Másik kinézet",
    );
    looks.replaceChildren(
      choices("Keret", named(FRAMES).map((f) => ({ ...f, content: framePreview(f.id) })), "frame", update, restyle),
    );
    details.replaceChildren(
      details.firstChild,
      choices(
        "Rajz",
        [{ id: "", name: "Nincs" }, ...Object.entries(ICONS).map(([id, [name, d]]) => ({ id, name, content: iconSvg(d) }))],
        "icon",
        update,
      ),
      choices("Rajz helye", named(LAYOUTS), "layout", update),
      choices("Betű", named(FONTS), "font", update),
    );
  };
  if (type.decor) {
    fillLooks();
    form.firstChild.after(looks); // A fő szöveg után rögtön a kinézet jön, az elhagyható mezők csak utána.
    form.append(details);
  }
  form.append(el("div", { className: "bottom" }, next));
  const preview = scene(draft.type === "ajandek" ? "Ajándékcímke" : "Mi legyen rajta?", canvas, warning);
  preview.classList.add("sticky");
  show(
    preview,
    form,
  );
  update();
}

function renderPrint() {
  const canvas = el("canvas", { role: "img", "aria-label": `Címke: ${draft.text || draft.caption}` });
  drawLabel(canvas, draft);

  const status = el("p", { className: "note", role: "status", hidden: true });
  const say = (text, kind = "") => {
    status.textContent = text;
    status.className = `note ${kind}`;
    status.hidden = false;
  };

  const amount = el("output", { "aria-live": "polite" });
  const less = el("button", { type: "button", "aria-label": "Kevesebb", onclick: () => setCopies(copies - 1) }, "−");
  const more = el("button", { type: "button", "aria-label": "Több", onclick: () => setCopies(copies + 1) }, "+");
  const printButton = el("button", { type: "button", className: "action", onclick: () => doPrint() }, "Nyomtatás");
  const today = el(
    "button",
    {
      type: "button",
      className: "plain",
      hidden: !draft.date || draft.date === todayIso(),
      onclick: () => {
        draft.date = todayIso();
        drawLabel(canvas, draft);
        today.hidden = true;
      },
    },
    "Mai dátum legyen rajta",
  );
  const showAll = el(
    "button",
    { type: "button", className: "plain", hidden: true, onclick: () => doPrint({ showAll: true }) },
    "Nem látom a nyomtatót a listában",
  );
  const edit = el("button", { type: "button", className: "plain", onclick: () => go("szoveg") }, "Módosítás");
  const nextName = el(
    "button",
    {
      type: "button",
      className: "plain",
      hidden: true,
      onclick: () => {
        draft = { ...draft, text: "" };
        copies = 1;
        go("szoveg");
      },
    },
    "Ugyanez más névvel",
  );
  const another = el("button", { type: "button", className: "plain", onclick: goHome }, "Új címke");

  function setCopies(n) {
    copies = Math.min(MAX_COPIES, Math.max(1, n));
    amount.textContent = `${copies} db`;
    printButton.textContent = `Nyomtatás, ${copies} db`;
    refresh();
  }
  function refresh() {
    printButton.disabled = busy || !bluetoothAvailable();
    less.disabled = busy || copies === 1;
    more.disabled = busy || copies === MAX_COPIES;
    for (const button of [today, showAll, nextName, edit, another]) button.disabled = busy;
  }

  async function doPrint(options) {
    if (busy) return;
    busy = true;
    refresh();
    const label = { ...draft };
    const total = copies;
    const onProgress = (e) => total > 1 && say(`Nyomtatás: ${Math.min(e.page + 1, total)} / ${total}`);
    try {
      if (!isConnected()) {
        say("Csatlakozás a nyomtatóhoz…");
        await connect(options);
      }
      say("Nyomtatás…");
      client.on("printprogress", onProgress);
      await print(canvas, total);
      addToHistory(label);
      showAll.hidden = true;
      nextName.hidden = draft.type !== "ajandek";
      say("Kész! Vedd le a címkét.", "ok");
      preview.classList.remove("printed");
      void preview.offsetWidth; // Enélkül a második nyomtatásnál nem indulna újra a mozgás.
      preview.classList.add("printed");
    } catch (e) {
      console.error(e);
      say(describeError(e), "error");
      showAll.hidden = isConnected();
    } finally {
      client.off("printprogress", onProgress);
      busy = false;
      refresh();
    }
  }

  const preview = scene("Nyomtatás", canvas);
  show(
    preview,
    el(
      "div",
      { className: "sheet" },
      today,
      el("div", { className: "copies" }, el("span", {}, "Hány darab?"), less, amount, more),
      printButton,
      bluetoothAvailable()
        ? status
        : el("p", { className: "note" }, "A nyomtatáshoz nyisd meg ezt az oldalt a Bluefy appban."),
      showAll,
      nextName,
      el("div", { className: "pair" }, edit, another),
    ),
  );
  setCopies(copies);
}

function renderRecent() {
  const list = el("ul", { className: "history" });
  const older = el("button", { type: "button", className: "more", onclick: () => fill(Infinity) }, "Régebbiek mutatása");

  const open = (item, step) => {
    draft = { ...item };
    copies = 1;
    go(step);
  };

  function fill(limit) {
    const items = loadHistory();
    older.hidden = items.length <= limit;
    list.replaceChildren(
      ...items.slice(0, limit).map((item) => {
        const title = (item.text || item.caption).replace(/\n/g, ", ");
        const action = (text, className, onclick) =>
          el("button", { type: "button", className, "aria-label": `${title}: ${text}`, onclick }, text);
        return el(
          "li",
          {},
          sampleCanvas(item),
          el(
            "div",
            {},
            action("Nyomtatás", "primary", () => open(item, "nyomtatas")),
            action("Módosítás", "plain", () => open(item, "szoveg")),
            action("Törlés", "remove", () => {
              if (!confirm(`Törlöd ezt a címkét? ${title}`)) return;
              removeFromHistory(item);
              fill(limit);
            }),
          ),
        );
      }),
    );
    if (!items.length) list.replaceChildren(el("li", { className: "note" }, "Még nincs kinyomtatott címke."));
  }

  fill(RECENT_COUNT);
  show(header("Legutóbbiak"), list, older, el("div", { className: "end" }));
}

addEventListener("popstate", render);
history.replaceState({ step: "tema" }, "");
render();
