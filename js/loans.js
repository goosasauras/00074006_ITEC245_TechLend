// marks late loans as overdue
const markoverdue = () => {
  // for loop checks each loan by its position
  for (let i = 0; i < loans.length; i++) {
    const l = loans[i];
    if (!l.ret && l.daysover() > 0) l.status = "overdue";
  }
  save();
};

// draws the loans table
const drawloans = () => {
  el("lrows").replaceChildren(...loans.map((l) => {
    const item = items.find((i) => i.tag === l.tag);
    const row = document.createElement("tr");
    [l.ref, l.tag, l.id, l.start, l.due, l.status, l.daysover(), l.late(item.value).toFixed(2)]
      .forEach((t) => cell(row, t));
    // highlights overdue rows, the status text also says overdue
    if (!l.ret && l.daysover() > 0) row.classList.add("late");
    const box = cell(row, "");
    if (!l.ret) btn(box, "return", "return", l.ref);
    return row;
  }));
  if (!loans.length) cell(el("lrows").insertRow(), "no loans yet").colSpan = 9;
};

// issues a new loan if every rule passes
el("lform").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const d = Object.fromEntries(new FormData(form));
  d.id = d.id.trim().toUpperCase();
  d.tag = d.tag.trim().toUpperCase();
  if (!showerrors(form, checkloan(d.id, d.tag, d.start, d.due))) return;

  const item = items.find((i) => i.tag === d.tag);
  const dep = item.deposit();
  const ref = nextref();
  item.lend();
  loans.push(new loan(ref, d.tag, d.id, d.start, d.due, dep));
  markoverdue();
  form.reset();
  el("lstart").value = today();
  drawloans();
  drawitems();
  // this line stays on screen so the deposit can be read
  el("bill").textContent = `${ref} issued, deposit TT$${dep.toFixed(2)}`;
  say("loan issued");
});

// one listener handles every return button
el("loans").addEventListener("click", (ev) => {
  const { act, key } = ev.target.dataset;
  if (act !== "return") return;
  const l = loans.find((x) => x.ref === key);
  const item = items.find((i) => i.tag === l.tag);
  const p = people.find((x) => x.id === l.id);
  const cond = document.querySelector('input[name="rcond"]:checked').value;
  if (!confirm("return " + l.tag + " as " + cond + "?")) return;

  // works out the bill and updates the item and balance
  const b = l.settle(item, p.type, cond);
  item.giveback(cond);
  if (b.total > 0) p.bal += b.total;
  save();
  drawloans();
  drawitems();
  drawpeople();

  const result = b.total < 0 ? "refund TT$" + (-b.total).toFixed(2) : "owed TT$" + b.total.toFixed(2);
  el("bill").textContent = `${l.ref}: usage ${b.fee.toFixed(2)}, late ${b.late.toFixed(2)}, ` +
    `damage ${b.damage.toFixed(2)}, deposit ${b.dep.toFixed(2)}, ${result}`;
});

el("lstart").value = today();
markoverdue();
drawloans();

// timer api: checks for overdue loans every minute
setInterval(() => {
  markoverdue();
  drawloans();
}, 60000);                                                               nb