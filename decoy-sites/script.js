// Shows a small message when a button with data-toast is clicked.
// Demo interactions only; no tracking events are transmitted yet.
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
