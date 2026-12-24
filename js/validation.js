// patterns for ids, phone numbers and asset tags
const rstu = /^\d{8}$/;
const rstaff = /^STF-\d{4}$/;
const rphone = /^868-\d{3}-\d{4}$/;
const rtag = { laptop: /^LAP-\d{4}$/, camera: /^CAM-\d{4}$/, projector: /^PRJ-\d{4}$/ };

// checks the borrower form; old is the id being edited
const checkperson = (p, emailbox, old = "") => {
  const e = {};
  const pattern = p.type === "student" ? rstu : rstaff;
  if (!pattern.test(p.id)) e.id = p.type === "student" ? "enter 8 digits" : "use STF-0000";
  else if (p.id !== old && people.find((x) => x.id === p.id)) e.id = "id already exists";
  if (!p.name.trim()) e.name = "enter a name";
  if (!p.email.trim() || !emailbox.checkValidity()) e.email = "enter a valid email";
  if (!rphone.test(p.phone)) e.phone = "use 868-000-0000";
  return e;
};

// checks the equipment form
const checkitem = (i) => {
  const e = {};
  if (!rtag[i.cat]?.test(i.tag)) e.tag = "tag does not match the category";
  else if (items.find((x) => x.tag === i.tag)) e.tag = "tag already exists";
  if (!i.name.trim()) e.name = "enter a name";
  if (!(Number(i.value) > 0)) e.value = "enter a value above 0";
  return e;
};

// checks the loan rules br2 to br6
const checkloan = (id, tag, start, due) => {
  const e = {};
  const p = people.find((x) => x.id === id);
  const i = items.find((x) => x.tag === tag);
  if (!p) e.id = "borrower not found";
  if (!i) e.tag = "item not found";
  if (!start) e.start = "choose a loan date";
  if (!due) e.due = "choose a due date";
  if (Object.keys(e).length) return e;

  // loans this person has not returned
  const open = loans.filter((l) => l.id === id && !l.ret);
  if (open.some((l) => l.daysover() > 0)) e.id = "borrower has an overdue loan";
  else if (p.bal > 100) e.id = "unpaid balance is over 100.00";
  else if (open.length >= p.maxloans()) e.id = "active loan limit reached";

  if (i.status !== "available") e.tag = "item is " + i.status;
  else if (!i.canlend(p.type)) e.tag = "only staff can borrow projectors";

  const n = days(start, due);
  if (n <= 0) e.due = "due date must be after the loan date";
  else if (n > p.maxdays()) e.due = "maximum is " + p.maxdays() + " days";
  return e;
};