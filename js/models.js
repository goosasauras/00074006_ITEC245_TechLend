// today as 2026-12-23 
 
const today = () => new Date().toLocaleDateString("en-CA");
// number of days between two dates
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// base class for all equipment
class equipment {
  // private fields, only this class can change them
  #status;
  #count;

  constructor(tag, name, value, cond = "good", status = "available", count = 0) {
    this.tag = tag;
    this.name = name;
    this.value = value;
    this.cond = cond;
    this.#status = status;
    this.#count = count;
  }

  // getters let other code read but not change
  get status() { return this.#status; }
  get count() { return this.#count; }

  // default rules
  canlend(type) { return true; }
  fee(n, type) { return 0; }
  deposit() { return this.value * 0.1; }

  // lends only if available
  lend() {
    if (this.#status !== "available") return false;
    this.#status = "on loan";
    return true;
  }

  // sets the new status on return
  giveback(cond) {
    if (this.#status !== "on loan") return false;
    this.cond = cond;
    this.#count++;
    if (cond === "damaged") this.#status = "under maintenance";
    else if (this.#count % p3 === 0) this.#status = "service due";
    else this.#status = "available";
    return true;
  }

  // makes a serviced item available
  service() {
    if (this.#status !== "under maintenance" && this.#status !== "service due") return false;
    this.#status = "available";
    return true;
  }

  // removes an item from lending
  retire() {
    if (this.#status === "on loan") return false;
    this.#status = "retired";
    return true;
  }

  // tells json.stringify what to save (the name toJSON must stay like this)
  toJSON() {
    return { cat: this.cat, tag: this.tag, name: this.name, value: this.value,
      cond: this.cond, status: this.#status, count: this.#count };
  }
}

// laptops have no deposit
class laptop extends equipment {
  // super runs the equipment constructor first, then adds the daily rate
  constructor(...args) {
    super(...args);
    this.rate = 0;
  }

  get cat() { return "laptop"; }
  deposit() { return 0; }
}

// cameras charge students per day
class camera extends equipment {
  // super runs the equipment constructor first, then adds the daily rate
  constructor(...args) {
    super(...args);
    this.rate = p4;
  }

  get cat() { return "camera"; }
  fee(n, type) { return type === "staff" ? 0 : n * this.rate; }
}

// projectors are for staff only, who pay no fee
class projector extends equipment {
  // super runs the equipment constructor first, then adds the daily rate
  constructor(...args) {
    super(...args);
    this.rate = 40;
  }

  get cat() { return "projector"; }
  canlend(type) { return type === "staff"; }
  fee(n, type) { return type === "staff" ? 0 : n * this.rate; }
}

// turns saved data back into the right class
const makeitem = (d) => {
  const args = [d.tag, d.name, d.value, d.cond, d.status, d.count];
  switch (d.cat) {
    case "laptop": return new laptop(...args);
    case "camera": return new camera(...args);
    case "projector": return new projector(...args);
    default: return null;
  }
};

// a person who borrows
class borrower {
  constructor(id, name, type, email, phone, bal = 0) {
    Object.assign(this, { id, name, type, email, phone, bal });
  }
  maxdays() { return this.type === "student" ? p1 : 14; }
  maxloans() { return this.type === "student" ? 2 : 4; }
}

// one loan of one item
class loan {
  constructor(ref, tag, id, start, due, dep, ret = "", charges = 0, status = "active") {
    Object.assign(this, { ref, tag, id, start, due, dep, ret, charges, status });
  }

  // days past the due date
  daysover(day = today()) {
    return Math.max(0, days(this.due, this.ret || day));
  }

  // late fee, capped at half the item value
  late(value, day = today()) {
    return Math.min(this.daysover(day) * p2, value * 0.5);
  }

  // works out the bill and closes the loan
  settle(item, type, cond, day = today()) {
    const fee = item.fee(Math.max(1, days(this.start, day)), type);
    const late = this.late(item.value, day);
    const damage = cond === "damaged" ? item.value * 0.2 : 0;
    this.ret = day;
    this.status = "returned";
    this.charges = fee + late + damage;
    return { fee, late, damage, dep: this.dep, total: this.charges - this.dep };
  }
}