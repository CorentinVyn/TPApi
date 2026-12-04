/* FICHIER PAGE D'UN PRODUIT */
import { getTeddie } from "./api.js";
import { lirePanier, ecrirePanier } from "./panier.js";
import { afficherToast } from "./toast.js";

const container = document.getElementById("produit");
const id = new URLSearchParams(window.location.search).get("id");

try {
  const teddy = await getTeddie(id);

  document.title = teddy.name;
  const couleurs = teddy.colors?.length
    ? `<fieldset class="couleurs">
        <legend>Couleur : <span id="couleur-choisie">${teddy.colors[0]}</span></legend>
        <ul>${teddy.colors.map((c, i) => `
          <li>
            <label>
              <input type="radio" name="couleur" value="${c}" ${i === 0 ? "checked" : ""}>
              <span>${c}</span>
            </label>
          </li>`).join("")}
        </ul>
      </fieldset>`
    : "";

  container.innerHTML = `
    <img src="${teddy.imageUrl}" alt="${teddy.name}">
    <div class="infos">
      <h1>${teddy.name}</h1>
      <div class="infos-corps">
        <div class="prix-ligne">
          <p class="price">${teddy.price} €</p>
          <p class="total">x <span id="total-quantite">1</span> = <strong id="total">${teddy.price} €</strong></p>
        </div>
        <p class="description">${teddy.description}</p>
        ${couleurs}
        <div class="actions">
          <div class="quantite">
            <span>Quantité :</span>
            <div class="compteur">
              <button type="button" id="moins" aria-label="Retirer un">−</button>
              <span id="quantite">1</span>
              <button type="button" id="plus" aria-label="Ajouter un">+</button>
            </div>
          </div>
          <button type="button" class="btn" id="ajouter-panier">Ajouter au panier</button>
        </div>
      </div>
    </div>
  `;

  let quantite = 1;
  const affichage = document.getElementById("quantite");
  const moins = document.getElementById("moins");
/* ---------- Met à jour la quantité et le total ---------- */
  function majQuantite(valeur) {
    quantite = Math.min(99, Math.max(1, valeur));
    affichage.textContent = quantite;
    document.getElementById("total-quantite").textContent = quantite;
    document.getElementById("total").textContent = `${teddy.price * quantite} €`;
    moins.disabled = quantite === 1;
  }
/* ---------- Gestion des boutons + et - ---------- */
  moins.addEventListener("click", () => majQuantite(quantite - 1));
  document.getElementById("plus").addEventListener("click", () => majQuantite(quantite + 1));
  majQuantite(1);

  let couleur = teddy.colors?.[0] ?? null;
/* ---------- Gestion du choix de couleur et de l'ajout au panier ---------- */
  for (const radio of document.querySelectorAll('input[name="couleur"]')) {
    radio.addEventListener("change", () => {
      couleur = radio.value;
      document.getElementById("couleur-choisie").textContent = couleur;
    });
  }
/* ---------- Ajoute le produit au panier ---------- */
  document.getElementById("ajouter-panier").addEventListener("click", () => {
    const produit = {
      id: teddy._id,
      nom: teddy.name,
      prix: teddy.price,
      image: teddy.imageUrl,
      couleur,
      quantite
    };

    const panier = lirePanier();
/* ---------- Vérifie si le produit est déjà dans le panier et met à jour la quantité ---------- */
    const index = panier.findIndex(p => p.id === produit.id && p.couleur === produit.couleur);
    if (index !== -1) {
      panier[index].quantite += produit.quantite;
    } else {
      panier.push(produit);
    }
    ecrirePanier(panier);
    afficherToast({
      titre: "Ajouté au panier ✓",
      texte: `${produit.quantite} × ${produit.nom} — ${produit.couleur}`,
      image: produit.image,
      lien: { href: "panier.html", texte: "Voir le panier" }
    });
  });
} catch (error) {
  container.textContent = "Impossible de charger cet ourson";
  console.error(error);
}