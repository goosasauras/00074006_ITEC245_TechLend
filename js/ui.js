// shortcut to get an element by id
const el = (id) => document.getElementById(id);

// shows a message, then hides it after 3 seconds
let timer;
const say = (text) => {
  el("msg").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => (el("msg").textContent = ""), 3000);
};

// puts each error beside its field and focuses the first one
const showerrors = (form, e) => {
  [...form.elements].filter((f) => f.name).forEach((f) => {
    const box = el(form.id + "-" + f.name);
    if (box) box.textContent = e[f.name] || "";
    f.setAttribute("aria-invalid", Boolean(e[f.name]));
  });
  const first = Object.keys(e)[0];
  if (first) form.elements[first].focus();
  return !first; // true when there are no errors
};

// makes a table cell
const cell = (row, text) => {
  const td = document.createElement("td");
  td.textContent = text;
  row.append(td);
  return td;
};

// makes an action button
const btn = (box, text, act, key) => {
  const b = document.createElement("button");
  b.textContent = text;
  b.dataset.act = act;
  b.dataset.key = key;
  box.append(b);
};

// current sort column and direction
let col = "tag";
let dir = 1;

// draws the equipment table
const drawitems = () => {
  const q = el("isearch").value.trim().toLowerCase();
  const cat = el("fcat").value;
  const stat = el("fstat").value;
  const list = items
    .filter((i) => (i.tag + " " + i.name).toLowerCase().includes(q))
    .filter((i) => (!cat || i.cat === cat) && (!stat || i.status === stat))
    .sort((a, b) => (a[col] > b[col] ? dir : a[col] < b[col] ? -dir : 0));

  el("irows").replaceChildren(...list.map((i) => {
    const row = document.createElement("tr");
    [i.tag, i.name, i.value.toFixed(2), i.status].forEach((t) => cell(row, t));
    const box = cell(row, "");
    if (["under maintenance", "service due"].includes(i.status)) btn(box, "serviced", "service", i.tag);
    if (!["on loan", "retired"].includes(i.status)) btn(box, "retire", "retire", i.tag);
    return row;
  }));
  if (!list.length) cell(el("irows").insertRow(), "no equipment found").colSpan = 5;
};

// adds a new item
el("iform").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  d.tag = d.tag.trim().toUpperCase();
  if (!showerrors(ev.target, checkitem(d))) return;
  items.push(makeitem({ ...d, name: d.name.trim(), value: Number(d.value) }));
  save();
  drawitems();
  ev.target.reset();
  say("item added");
});

// one listener handles the sort, serviced and retire buttons
el("equip").addEventListener("click", (ev) => {
  const { sort, act, key } = ev.target.dataset;
  if (sort) {
    dir = sort === col ? -dir : 1;
    col = sort;
    drawitems();
  }
  if (!act) return;
  if (act === "retire" && !confirm("retire " + key + "?")) return;
  const item = items.find((i) => i.tag === key);
  if (!item) return say("item not found");
  item[act]();
  save();
  drawitems();
  say("item updated");
});

// redraws as the officer types or changes a filter
["isearch", "fcat", "fstat"].forEach((id) => {
  el(id).value = sessionStorage.getItem(id) || "";
  el(id).addEventListener("input", () => {
    sessionStorage.setItem(id, el(id).value);
    drawitems();
  });
});

drawitems();