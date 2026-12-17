// Écouteurs communs aux clics, formulaires et champs.
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (b && !/INPUT|SELECT/.test(b.tagName)) {
    e.preventDefault();
    actions[b.dataset.a](b.dataset, b);
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.matches("#register-form")) {
    e.preventDefault();
    actions.inscrireClient();
  }
});
document.addEventListener("change", (e) => {
  const b = e.target.closest("[data-a]");
  if (b && /INPUT|SELECT/.test(b.tagName)) actions[b.dataset.a](b.dataset, b);
});
