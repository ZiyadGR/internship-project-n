// Shows a small message when a button with data-toast is clicked.
// Every action button also has data-track="..." so a tracker can detect it.
const toast = document.getElementById("toast");
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  toast.textContent = el.dataset.toast;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
});
document.querySelectorAll("form").forEach((f) =>
  f.addEventListener("submit", (e) => e.preventDefault())
);
