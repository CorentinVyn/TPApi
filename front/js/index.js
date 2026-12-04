/* ---------- Affichage de la liste des oursons ---------- */
import { getTeddies } from "./api.js";


const container = document.getElementById("teddies-list");

try{
  /* ---------- Récupère la liste des oursons et les affiche ---------- */
  const teddies = await getTeddies();

  for (const nb of document.querySelectorAll(".nb-teddies")){
    nb.textContent = teddies.length;
  }

  for (const teddy of teddies){
    const card = document.createElement("article");
    card.innerHTML = `
    <a href="product.html?id=${teddy._id}">
      <h1>${teddy.name}</h1>
      <img class="card-img" src="${teddy.imageUrl}" alt="${teddy.name}">
      <p class="price">${teddy.price} €</p>
      <p class="description">${teddy.description}</p>
      <span class="btn">Voir le produit</span>
    </a>
    `;
    container.appendChild(card);
  }
} catch (error){
  container.textContent = "Impossible de charger les oursons";
  console.error(error);
}
