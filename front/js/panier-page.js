/* FICHIER PRINCIPAL DE LA PAGE PANIER */
import { lirePanier, ecrirePanier } from "./panier.js";
import { orderTeddies } from "./api.js";

const contenu = document.getElementById("contenu-panier");
const formulaire = document.getElementById("formulaire-commande");
const erreurEnvoi = document.getElementById("erreur-envoi");

/* ---------- Affiche le panier ---------- */
function afficherPanier() {
  const panier = lirePanier();

  if (panier.length === 0) {
    formulaire.hidden = true;
    contenu.innerHTML = `
      <p class="vide">Ton panier est vide.</p>
      <a class="btn" href="index.html">Voir les Teddies</a>`;
    return;
  }

  formulaire.hidden = false;
  const total = panier.reduce((somme, p) => somme + p.prix * p.quantite, 0);

  contenu.innerHTML = `
    <div class="tableau-conteneur">
      <table>
        <thead>
          <tr>
            <th>Ourson</th>
            <th>Couleur</th>
            <th class="nombre">Prix</th>
            <th class="nombre">Quantité</th>
            <th class="nombre">Sous-total</th>
            <th><span hidden>Supprimer</span></th>
          </tr>
        </thead>
        <tbody>
          ${panier.map((p, i) => `
            <tr>
              <td>
                <div class="ourson">
                  ${p.image ? `<img src="${p.image}" alt="">` : ""}
                  <span>${p.nom}</span>
                </div>
              </td>
              <td>${p.couleur ?? "—"}</td>
              <td class="nombre">${p.prix} €</td>
              <td class="nombre">${p.quantite}</td>
              <td class="nombre">${p.prix * p.quantite} €</td>
              <td>
                <button type="button" class="supprimer" data-index="${i}"
                  aria-label="Retirer ${p.nom} (${p.couleur}) du panier">×</button>
              </td>
            </tr>`).join("")}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4">Total</td>
            <td class="nombre">${total} €</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>`;
}

/* ---------- Supprime un produit du panier ---------- */
contenu.addEventListener("click", e => {
  const bouton = e.target.closest(".supprimer");
  if (!bouton) return;
  const panier = lirePanier();
  panier.splice(Number(bouton.dataset.index), 1);
  ecrirePanier(panier);
  afficherPanier();
});

/* ---------- Validation du formulaire et envoi de la commande ---------- */
const NOM = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const regles = {
  firstName: v => NOM.test(v) ? "" : "Prénom invalide (lettres, 2 caractères min.)",
  lastName: v => NOM.test(v) ? "" : "Nom invalide (lettres, 2 caractères min.)",
  address: v => v.length >= 5 ? "" : "Adresse trop courte",
  city: v => NOM.test(v) ? "" : "Ville invalide",
  email: v => EMAIL.test(v) ? "" : "Email invalide (ex. nom@mail.fr)"
};

/* ---------- Valide un champ du formulaire ---------- */
function validerChamp(nom) {
  const input = formulaire.elements[nom];
  const valeur = input.value.trim();
  const message = valeur === "" ? "Champ obligatoire" : regles[nom](valeur);
  document.getElementById(`${nom}-erreur`).textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return message === "";
}

/* ---------- Vérifie que la commande est valide ---------- */
function estCommandeValide({ contact, products }) {
  const champsContact = ["firstName", "lastName", "address", "city", "email"];
  const contactOk = contact !== null && typeof contact === "object"
    && champsContact.every(c => typeof contact[c] === "string" && contact[c].length > 0);
  const produitsOk = Array.isArray(products) && products.length > 0
    && products.every(id => typeof id === "string" && id.length > 0);
  return contactOk && produitsOk;
}

/* ---------- Ajoute les écouteurs d'événements pour valider les champs ---------- */
for (const nom of Object.keys(regles)) {
  const input = formulaire.elements[nom];
  input.addEventListener("blur", () => validerChamp(nom));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validerChamp(nom);
  });
}

/* ---------- Soumet le formulaire et envoie la commande à l'API ---------- */
formulaire.addEventListener("submit", async e => {
  e.preventDefault();
  erreurEnvoi.textContent = "";

  const tousValides = Object.keys(regles).map(validerChamp).every(Boolean);
  if (!tousValides) {
    formulaire.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  /* ---------- Prépare les données de la commande ---------- */
  const contact = {};
  for (const nom of Object.keys(regles)) {
    contact[nom] = formulaire.elements[nom].value.trim();
  }

  /* ---------- Prépare la liste des produits (id répété selon la quantité) ---------- */
  const products = lirePanier().flatMap(p => Array(p.quantite).fill(String(p.id)));

  const commande = { contact, products };
  if (!estCommandeValide(commande)) {
    erreurEnvoi.textContent = "Les données de la commande sont invalides.";
    return;
  }
/* ---------- Envoie la commande à l'API et affiche la confirmation ---------- */
  const bouton = formulaire.querySelector(".btn-commander");
  bouton.disabled = true;
  bouton.textContent = "Envoi…";

  try {
    const reponse = await orderTeddies(commande);
    ecrirePanier([]);
    document.querySelector(".panier-grille").innerHTML = `
      <div class="confirmation">
        <p>Merci ${contact.firstName}, ta commande est confirmée !</p>
        <p>Numéro de commande : <code>${reponse.orderId}</code></p>
        <a class="btn" href="index.html">Retour à l'accueil</a>
      </div>`;
  } catch (error) {
    console.error(error);
    erreurEnvoi.textContent = "La commande n'a pas pu être envoyée. Réessaie plus tard.";
    bouton.disabled = false;
    bouton.textContent = "Commander";
  }
});

afficherPanier();
