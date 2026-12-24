// shows one section and hides the others
const show = (page) => {
  document.querySelectorAll("section").forEach((s) => {
    s.hidden = s.id !== page;
  });
  sessionStorage.setItem("page", page); // remembers the page on refresh
};

// one listener handles every nav button
document.getElementById("nav").addEventListener("click", (e) => {
  const page = e.target.dataset.page;
  if (page) show(page);
});

show(sessionStorage.getItem("page") || "dash"); // opens the last page or dashboard