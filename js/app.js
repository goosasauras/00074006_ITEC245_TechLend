// shows one section and hides the others
const show = (page) => {
  document.querySelectorAll("section").forEach((s) => {
    s.hidden = s.id !== page;
  });
  sessionStorage.setItem("page", page); // remembers the page on refresh
};

// makes an element with text and adds it to a parent
const add = (parent, tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
};

// adds up a list, the callback pick chooses which number to add
const total = (list, pick) => list.reduce((sum, x) => sum + pick(x), 0);

// draws the dashboard and report totals
class board {
  constructor() {
    this.dash = add(el("dash"), "div", "");
    this.rep = add(el("reports"), "div", "");
  }

  draw() {
    const open = loans.filter((l) => !l.ret);
    const over = open.filter((l) => l.daysover() > 0);
    const owed = total(people, (p) => p.bal);
    const charged = total(loans, (l) => l.charges);

    // dashboard: loan counts and overdue list
    this.dash.replaceChildren();
    add(this.dash, "p", "active loans: " + open.length);
    add(this.dash, "p", "overdue loans: " + over.length);
    over.forEach((l) => {
      const fee = l.late(items.find((i) => i.tag === l.tag).value);
      const line = add(this.dash, "p",
        `⚠ overdue: ${l.ref}, ${l.tag}, ${l.daysover()} days, late fee TT$${fee.toFixed(2)}`);
      line.classList.add("late");
    });
    if (!over.length) add(this.dash, "p", "no overdue loans, everything is on time");

    // report: items by status and money totals
    this.rep.replaceChildren();
    ["available", "on loan", "under maintenance", "service due", "retired"].forEach((s) => {
      add(this.rep, "p", s + ": " + items.filter((i) => i.status === s).length);
    });
    add(this.rep, "p", "total fees collected: TT$" + Math.max(0, charged - owed).toFixed(2));
    add(this.rep, "p", "total unpaid balances: TT$" + owed.toFixed(2));
  }
}

const view = new board();

// one listener handles every nav button
el("nav").addEventListener("click", (e) => {
  const page = e.target.dataset.page;
  if (page) show(page);
});

// bind keeps "this" as view, without it "this" would be the nav
el("nav").addEventListener("click", view.draw.bind(view));

// theme button, saved in a cookie
const tbtn = add(document.querySelector("header"), "button", "light/dark theme");
document.body.classList.toggle("dark", gettheme() === "dark");
tbtn.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  settheme(dark ? "dark" : "light");
});

// reset button, asks before clearing data
const rbtn = add(document.querySelector("header"), "button", "reset sample data");
rbtn.addEventListener("click", () => {
  if (!confirm("reset all data?")) return;
  reset();
  el("bform").reset();
  el("bill").textContent = "";
  drawitems();
  drawpeople();
  drawloans();
  view.draw();
  say("sample data restored");
});

show(sessionStorage.getItem("page") || "dash"); // opens the last page or dashboard
view.draw();
setInterval(() => view.draw(), 60000); // keeps totals up to date