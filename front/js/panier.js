/* FICHIER GESTION DU PANIER (localStorage) */
export function lirePanier() {
  try {
    return JSON.parse(localStorage.getItem("panier")) || [];
  } catch {
    return [];
  }
}

export function ecrirePanier(panier) {
  localStorage.setItem("panier", JSON.stringify(panier));
  majBadgePanier();
}

export function compterPanier() {
  return lirePanier().reduce((total, p) => total + (Number(p.quantite) || 0), 0);
}

export function majBadgePanier() {
  const badge = document.getElementById("panier-nombre");
  if (!badge) return;
  const nombre = compterPanier();
  badge.textContent = nombre > 99 ? "99+" : nombre;
  badge.hidden = nombre === 0;
  badge.closest("a")?.setAttribute("aria-label", `Panier : ${nombre} article(s)`);
}

majBadgePanier();
window.addEventListener("storage", e => {
  if (e.key === "panier") majBadgePanier();
});

const panier = lirePanier();

