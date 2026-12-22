// A polc tárgyai. Minden téma egy tárgy: kicsiben a főoldal polcán, nagyban a címke mögött.
// Csak a kéktónusok (t1 alap, t2 árnyék, t3 világos) és a barack (ac, ac2) használható, lásd index.html.

const p = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const line = (cls, width, d) => `<path class="line ${cls}" stroke-width="${width}" d="${d}"/>`;
const hole = (x, y, r) => `<circle class="wall" cx="${x}" cy="${y}" r="${r}"/>`;

/** name: a polcon látható rövid név; small: 170×140-es rajz; tag: a névcímke helye [x, y, szélesség]; hero: 390×286-os rajz. */
const OBJECTS = {
  ajandek: {
    name: "Ajándék",
    tag: [30, 84, 110],
    small:
      p("t1", "M22 58h126v82H22z") + p("t2", "M112 58h36v82h-36z") + p("t3", "M14 40h142v22H14z") + p("ac", "M76 40h18v100H76z") +
      p("ac", "M85 40C60 40 46 26 54 14s28 2 31 26c3-24 23-38 31-26s-6 26-31 26z"),
    hero:
      p("t1", "M44 100h302v186H44z") + p("t2", "M284 100h62v186h-62z") + p("t3", "M28 70h334v40H28z") + p("ac", "M174 70h42v216h-42z") +
      p("ac", "M195 70C136 70 104 40 122 14s64 4 73 56c9-52 55-82 73-56s-14 56-73 56z") +
      p("ac2", "M195 70c-30-6-50-20-44-32s34 4 44 32c10-28 38-44 44-32s-14 26-44 32z"),
  },
  lekvar: {
    name: "Lekvár",
    tag: [34, 78, 102],
    small:
      p("ac", "M46 14h78v18H46z") + p("t1", "M42 32h86c14 12 16 24 16 40v54c0 9-6 14-14 14H40c-8 0-14-5-14-14V72c0-16 2-28 16-40z") +
      p("t2", "M112 32h16c14 12 16 24 16 40v54c0 9-6 14-14 14h-20c8-30 10-76 2-108z") + line("white", 5, "M38 60c2-8 5-13 10-17"),
    hero:
      p("ac", "M82 14h226v40H82z") + p("ac2", "M82 42h226v12H82z") +
      p("t1", "M76 54h238c28 18 38 42 38 72v132c0 18-12 28-28 28H66c-16 0-28-10-28-28V126c0-30 10-54 38-72z") +
      p("t2", "M284 54h30c28 18 38 42 38 72v132c0 18-12 28-28 28h-42c18-60 22-164 2-232z") + line("white", 8, "M62 106c4-14 11-22 21-30"),
  },
  befott: {
    name: "Befőtt",
    tag: [40, 72, 90],
    small:
      p("t3", "M52 4h66v14H52z") + p("t2", "M46 18h78v12H46z") + p("t1", "M40 30h90v96c0 9-6 14-14 14H54c-8 0-14-5-14-14z") +
      p("t2", "M108 30h22v96c0 9-6 14-14 14h-14c6-34 8-76 6-110z") + line("accent", 5, "M115 12h21v30"),
    hero:
      p("t3", "M86 12h218v32H86z") + p("t2", "M70 44h250v24H70z") + p("t1", "M50 68h290v190c0 18-12 28-28 28H78c-16 0-28-10-28-28z") +
      p("t2", "M284 68h56v190c0 18-12 28-28 28h-38c14-70 18-150 10-218z") + line("accent", 9, "M300 28h44v66"),
  },
  fagyaszto: {
    name: "Fagyasztó",
    tag: [29, 82, 112],
    small: p("t3", "M20 58h130l-8 82H28z") + p("t1", "M116 58h34l-8 82h-30z") + p("t2", "M12 44h146v18H12z"),
    hero:
      p("t1", "M84 24h222l-6 44H90z") + p("t2", "M262 24h44l-6 44h-38z") + p("ac", "M74 8h242v18H74z") +
      p("t3", "M34 100h322l-14 186H48z") + p("t1", "M296 100h60l-14 186h-52z") + p("t2", "M20 68h350v36H20z"),
  },
  fuszer: {
    name: "Fűszer",
    tag: [40, 84, 90],
    small:
      p("t1", "M39 36v94c0 14 92 14 92 0V36c0 13-92 13-92 0z") +
      p("t2", "M112 43c12-2 19-4 19-7v94c0 4-8 7-19 9z") + p("ac", "M39 54c0 13 92 13 92 0v8c0 13-92 13-92 0z") + `<ellipse class="t3" cx="85" cy="36" rx="46" ry="10"/>`,
    hero:
      p("t1", "M47 40v220c0 35 296 35 296 0V40c0 35-296 35-296 0z") +
      p("t2", "M290 60c34-5 53-12 53-20v220c0 9-20 16-53 21z") + p("ac", "M47 76c0 35 296 35 296 0v18c0 35-296 35-296 0z") + `<ellipse class="t3" cx="195" cy="40" rx="148" ry="26"/>`,
  },
  sutemeny: {
    name: "Sütemény",
    tag: [32, 76, 106],
    small:
      `<circle class="line light" stroke-width="5" cx="85" cy="21" r="8"/>` + p("t1", "M24 118c0-60 26-88 61-88s61 28 61 88z") +
      p("t2", "M104 33c26 9 42 38 42 85h-26c2-36-4-66-16-85z") + p("t3", "M10 118h150v10H10zM66 128h38v12H66z"),
    hero:
      `<circle class="line accent" stroke-width="9" cx="195" cy="22" r="13"/>` + p("t1", "M38 260c0-170 62-222 157-222s157 52 157 222z") +
      p("t2", "M250 45c66 18 102 78 102 215h-56c4-100-6-168-46-215z") + line("white", 8, "M80 126c5-12 11-21 19-29") +
      p("t3", "M14 260h362v14H14zM150 274h90v12h-90z"),
  },
  haztartas: {
    name: "Háztartás",
    tag: [29, 86, 112],
    small:
      p("t1", "M14 56h142v84H14z") + p("t2", "M122 56h34v84h-34z") + line("accent", 8, "M58 56V40h54v16") + p("t3", "M14 56h142v12H14z"),
    hero:
      line("accent", 16, "M132 84V32h126v52") + p("t1", "M30 80h330v206H30z") + p("t2", "M294 80h66v206h-66z") + p("t3", "M18 72h354v30H18z"),
  },
  iratok: {
    name: "Iratok",
    tag: [40, 84, 90],
    small:
      p("t2", "M30 22h34v118H30z") + p("t1", "M64 22h40v118H64z") + p("t3", "M104 22h36v118h-36z") + hole(47, 50, 7) + hole(84, 50, 7) + hole(122, 50, 7),
    hero:
      p("t2", "M36 12h100v274H36z") + p("t1", "M136 12h112v274H136z") + p("t3", "M248 12h106v274H248z") + p("ac", "M248 84h106v14H248z") +
      hole(86, 56, 16) + hole(192, 56, 16) + hole(301, 56, 16),
  },
  ures: {
    name: "Üres címke",
    tag: [26, 88, 118],
    small:
      p("t2", "M85 126h72v14H85z") + `<circle class="t1" cx="85" cy="78" r="62"/><circle class="t3" cx="85" cy="78" r="44"/><circle class="ac" cx="85" cy="78" r="25"/>` +
      hole(85, 78, 17),
    hero:
      `<circle class="t1" cx="195" cy="58" r="56"/><circle class="t3" cx="195" cy="58" r="42"/><circle class="ac" cx="195" cy="58" r="28"/>` +
      hole(195, 58, 18) + p("t1", "M40 100h310v186H40z") + p("t2", "M290 100h60v186h-60z") + p("t3", "M28 92h334v22H28z"),
  },
};

const svg = (viewBox, className, content) => {
  const template = document.createElement("template");
  template.innerHTML = `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true">${content}</svg>`;
  return template.content.firstChild;
};

const objectOf = (theme) => OBJECTS[theme] ?? OBJECTS.ures;

/** Kis tárgy a főoldal polcára, a témája nevével (vagy anélkül). */
export function shelfObject(theme, named = true) {
  const { name, small, tag } = objectOf(theme);
  if (!named) return svg("0 0 170 140", "object", small);
  const [x, y, w] = tag;
  return svg(
    "0 0 170 140",
    "object",
    `${small}<rect class="paper" x="${x}" y="${y}" width="${w}" height="34" rx="4"/><text x="${x + w / 2}" y="${y + 23.5}">${name}</text>`,
  );
}

/** Nagy tárgy a polcon; a címke ennek az elejére kerül. */
export const heroObject = (theme) => svg("0 0 390 300", "hero", `${p("shelf", "M-400 286h1190v14H-400z")}<g>${objectOf(theme).hero}</g>`);

const FRAME_SHAPES = {
  nincs: "",
  vekony: `<rect x="3" y="3" width="42" height="24" rx="3"/>`,
  dupla: `<rect x="2" y="2" width="44" height="26" rx="4"/><rect x="6.5" y="6.5" width="35" height="17" rx="2"/>`,
  szaggatott: `<rect x="3" y="3" width="42" height="24" rx="3" stroke-dasharray="5 4"/>`,
  diszes: `<path d="M9 3h30a6 6 0 0 0 6 6v12a6 6 0 0 0-6 6H9a6 6 0 0 0-6-6V9a6 6 0 0 0 6-6z"/>`,
  csipkes: `<rect x="4" y="4" width="40" height="22" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 6.2"/>`,
  sarok: `<path d="M3 11V3h9M36 3h9v8M45 19v8h-9M12 27H3v-8"/>`,
};

export const framePreview = (id) => (FRAME_SHAPES[id] ? svg("0 0 48 30", "frame-preview", FRAME_SHAPES[id]) : null);
