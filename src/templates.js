// A sablonok témák szerint. Új sablonhoz elég egy sort hozzáadni; minden mezője átírható az appban.
// A mezők: type, caption (felső sor), text (fő szöveg), from, icon, frame, layout, font, date (true: mai dátum).
const gift = (name, caption, icon, frame, layout, font = "dolt") => ({
  type: "ajandek", name, caption, icon, frame, layout, font,
});
const food = (caption, icon, frame, layout, font = "sima") => (text, own = icon) => ({
  type: "etel", caption, text, icon: own, frame, layout, font, date: true,
});
const sign = (text, icon, frame = "vekony", caption = "") => ({
  type: "felirat", text, caption, icon, frame, layout: "bal", font: "sima",
});
const spice = (text, icon = "level") => ({
  type: "felirat", text, caption: "", icon, frame: "sarok", layout: "felul", font: "klasszikus",
});

const jam = food("Házi lekvár", "uveg", "csipkes", "bal", "dolt");
const syrup = food("Házi szörp", "pohar", "csipkes", "bal", "dolt");
const pickle = food("Házi savanyúság", "uveg", "dupla", "bal", "klasszikus");
const preserve = food("Házi befőtt", "uveg", "dupla", "bal", "klasszikus");
const frozen = food("Fagyasztott", "hopehely", "vekony", "bal");
const cake = food("Házi sütemény", "torta", "diszes", "felul", "dolt");

export const CATEGORIES = [
  {
    id: "ajandek", name: "Ajándék, ünnep", icon: "ajandek",
    templates: [
      gift("Karácsony", "Boldog karácsonyt!", "fenyo", "diszes", "ketoldalt"),
      gift("Karácsony, haranggal", "Kellemes ünnepeket!", "harang", "dupla", "bal", "klasszikus"),
      gift("Karácsony, csillaggal", "Szeretettel karácsonyra", "csillag", "sarok", "felul"),
      gift("Mikulás", "A Mikulás hozta", "ajandek", "szaggatott", "bal", "sima"),
      gift("Születésnap", "Boldog születésnapot!", "torta", "csipkes", "felul"),
      gift("Születésnap, lufival", "Isten éltessen!", "lufi", "vekony", "ketoldalt", "sima"),
      gift("Névnap", "Boldog névnapot!", "virag", "diszes", "bal"),
      gift("Újév", "Boldog új évet!", "pohar", "dupla", "ketoldalt"),
      gift("Húsvét", "Kellemes húsvétot!", "tojas", "csipkes", "ketoldalt"),
      gift("Anyák napja", "Anyák napjára", "virag", "csipkes", "felul"),
      gift("Valentin-nap", "Szeretettel", "sziv", "diszes", "ketoldalt"),
      gift("Esküvő", "Sok boldogságot!", "gyuru", "dupla", "felul"),
      gift("Babaköszöntő", "Isten hozott!", "cumi", "csipkes", "bal"),
      gift("Ballagás", "Gratulálunk!", "konyv", "dupla", "bal", "klasszikus"),
      gift("Köszönet", "Köszönöm!", "sziv", "sarok", "felul"),
      gift("Házi ajándék", "Szeretettel készítettem", "uveg", "szaggatott", "bal"),
    ],
  },
  {
    id: "lekvar", name: "Lekvár, szörp, méz", icon: "uveg",
    templates: [
      jam("Barack", "alma"), jam("Eper", "eper"), jam("Szilva"), jam("Meggy", "cseresznye"), jam("Málna", "eper"),
      jam("Ribizli", "cseresznye"), jam("Cseresznye", "cseresznye"), jam("Füge"), jam("Sütőtök"),
      jam("Csipkebogyó", "virag"), jam("Vegyes gyümölcs", "alma"),
      syrup("Bodza", "virag"), syrup("Málna"), syrup("Levendula", "level"), syrup("Citrom"),
      food("Termelői", "mez", "diszes", "bal", "dolt")("Méz"),
    ],
  },
  {
    id: "befott", name: "Befőtt, savanyúság", icon: "cseresznye",
    templates: [
      pickle("Csemegeuborka"), pickle("Kovászos uborka"), pickle("Csalamádé"), pickle("Almapaprika", "paprika"),
      pickle("Cékla"), pickle("Savanyú káposzta"),
      preserve("Meggy", "cseresznye"), preserve("Cseresznye", "cseresznye"), preserve("Őszibarack", "alma"),
      preserve("Körte"), preserve("Szilva"),
      food("Házi", "paprika", "dupla", "bal", "klasszikus")("Lecsó"),
      food("Házi", "uveg", "dupla", "bal", "klasszikus")("Paradicsomlé"),
    ],
  },
  {
    id: "fagyaszto", name: "Fagyasztó", icon: "hopehely",
    templates: [
      frozen("Húsleves", "fazek"), frozen("Pörkölt", "fazek"), frozen("Töltött káposzta", "fazek"),
      frozen("Bableves", "fazek"), frozen("Alaplé", "fazek"), frozen("Darált hús"), frozen("Csirkemell"),
      frozen("Hal", "hal"), frozen("Zöldborsó"), frozen("Kukorica"), frozen("Vegyes zöldség"),
      frozen("Meggy", "cseresznye"), frozen("Gomba", "gomba"), frozen("Pogácsa"), frozen("Kenyér"),
    ],
  },
  {
    id: "fuszer", name: "Fűszer, kamra", icon: "level",
    templates: [
      spice("Pirospaprika", "paprika"), spice("Erős paprika", "paprika"), spice("Bazsalikom"), spice("Oregánó"),
      spice("Majoránna"), spice("Kakukkfű"), spice("Rozmaring"), spice("Babérlevél"), spice("Kapor"),
      spice("Bors", ""), spice("Só", ""), spice("Köménymag", ""), spice("Fahéj", ""), spice("Vaníliás cukor", ""),
      spice("Liszt", ""), spice("Rizs", ""), spice("Porcukor", ""), spice("Zsemlemorzsa", ""),
      spice("Tea", "csesze"), spice("Kávé", "csesze"),
    ],
  },
  {
    id: "sutemeny", name: "Sütemény", icon: "torta",
    templates: [
      cake("Bejgli", "fenyo"), cake("Mézeskalács", "csillag"), cake("Szaloncukor", "fenyo"), cake("Pogácsa"),
      cake("Hókifli", "hopehely"), cake("Linzer", "sziv"), cake("Zserbó"), cake("Almás pite", "alma"),
      cake("Diós kalács"), cake("Aprósütemény", "csesze"),
    ],
  },
  {
    id: "haztartas", name: "Háztartás", icon: "haz",
    templates: [
      sign("Varródoboz", "gomb"), sign("Gyógyszerek", "gyogyszer"), sign("Kötszer", "gyogyszer"),
      sign("Szerszámok", "csavarkulcs"), sign("Csavarok", "csavarkulcs"), sign("Kulcsok", "kulcs"),
      sign("Elemek", "doboz"), sign("Töltők, kábelek", "doboz"), sign("Tisztítószerek", "haz"),
      sign("Téli ruhák", "ruha"), sign("Nyári ruhák", "ruha"), sign("Kinőtt ruhák", "ruha"),
      sign("Karácsonyi díszek", "fenyo"), sign("Húsvéti díszek", "tojas"), sign("Fényképek", "sziv"),
      sign("Játékok", "csillag"), sign("Vetőmag", "level"),
      sign("Törékeny!", "figyelem", "szaggatott"), sign("Ne dobd ki!", "figyelem", "szaggatott"),
    ],
  },
  {
    id: "iratok", name: "Iratok", icon: "irat",
    templates: [
      sign("Számlák", "irat"), sign("Garanciák", "irat"), sign("Biztosítás", "irat"), sign("Szerződések", "irat"),
      sign("Orvosi papírok", "gyogyszer"), sign("Adó", "irat"), sign("Nyugdíj", "irat"), sign("Autó", "auto"),
      sign("Lakás", "haz"), sign("Receptek", "konyv"), sign("Bizonyítványok", "konyv"),
      { type: "sorok", name: "Név és cím", text: "", placeholder: "Minta Mária\nPécs\nVirág utca 1.\n7621", icon: "", frame: "nincs" },
    ],
  },
  {
    id: "ures", name: "Üres címke", icon: "ceruza",
    templates: [
      { type: "etel", name: "Étel dátummal", text: "", placeholder: "Étel", date: true, icon: "fazek", frame: "nincs", layout: "bal" },
      { type: "felirat", name: "Egyszerű felirat", text: "", placeholder: "Felirat", icon: "", frame: "nincs" },
      { type: "sorok", name: "Több soros", text: "", placeholder: "Első sor\nMásodik sor\nHarmadik sor", icon: "", frame: "nincs" },
      { type: "ajandek", name: "Ajándékkísérő", caption: "", text: "", icon: "ajandek", frame: "diszes", layout: "bal" },
    ],
  },
];
