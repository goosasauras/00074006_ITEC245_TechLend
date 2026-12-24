// the three lists the app works with
let items = [];
let people = [];
let loans = [];
let nextref;

// closure that keeps the loan counter private (LN-0001, LN-0002...)
const makeref = (n) => () => "LN-" + String(++n).padStart(4, "0");

// sample items: category, tag, name, value
const sitems = [
  ["laptop", "LAP-0001", "dell latitude", 5000],
  ["laptop", "LAP-0002", "hp probook", 4500],
  ["laptop", "LAP-0003", "lenovo thinkpad", 5500],
  ["laptop", "LAP-0004", "acer aspire", 3500],
  ["camera", "CAM-0001", "canon eos", 6000],
  ["camera", "CAM-0002", "nikon d3500", 4800],
  ["camera", "CAM-0003", "sony alpha", 7000],
  ["camera", "CAM-0004", "fujifilm xt", 6500],
  ["projector", "PRJ-0001", "epson x49", 4000],
  ["projector", "PRJ-0002", "benq mx", 3800],
  ["projector", "PRJ-0003", "viewsonic pa", 3200],
  ["projector", "PRJ-0004", "optoma hd", 4200],
];

// sample borrowers: id, name, type, email, phone
const speople = [
  ["00011111", "leandra joseph", "student", "leandra@example.com", "868-555-1111"],
  ["00022222", "brianna joseph", "student", "brianna@example.com", "868-555-2222"],
  ["00033333", "levi joseph", "student", "levi@example.com", "868-555-3333"],
  ["STF-0001", "leandra joseph", "staff", "leandra.staff@example.com", "868-555-4444"],
  ["STF-0002", "brianna joseph", "staff", "brianna.staff@example.com", "868-555-5555"],
  ["STF-0003", "levi joseph", "staff", "levi.staff@example.com", "868-555-6666"],
];

// reads a saved list, or uses the backup if missing or damaged
const read = (key, backup) => {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return backup;
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error("not a list");
    return data;
  } catch (err) {
    console.error(err);
    alert("could not read saved " + key + ", sample data loaded");
    return backup;
  }
};

// saves all three lists
const save = () => {
  try {
    localStorage.setItem("items", JSON.stringify(items));
    localStorage.setItem("people", JSON.stringify(people));
    localStorage.setItem("loans", JSON.stringify(loans));
  } catch (err) {
    console.error(err);
    alert("could not save your changes");
  }
};

// loads the data and turns it back into class objects
const load = () => {
  const i = sitems.map(([cat, tag, name, value]) => ({ cat, tag, name, value }));
  const p = speople.map(([id, name, type, email, phone]) => ({ id, name, type, email, phone, bal: 0 }));
  items = read("items", i).map(makeitem);
  people = read("people", p).map((d) => Object.assign(new borrower(), d));
  loans = read("loans", []).map((d) => Object.assign(new loan(), d));
  nextref = makeref(loans.length);
  save();
};

// clears saved data and loads the samples again
const reset = () => {
  ["items", "people", "loans"].forEach((k) => localStorage.removeItem(k));
  load();
};

// saves the theme in a cookie for 30 days
const settheme = (t) => {
  document.cookie = `theme=${t}; max-age=${60 * 60 * 24 * 30}; path=/`;
};

// reads the theme from the cookie
const gettheme = () =>
  document.cookie.split("; ").find((c) => c.startsWith("theme="))?.split("=")[1] || "light";

load();