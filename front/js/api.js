/* ---------- FICHIER REGROUPEANT LES FONCTIONS POUR INTERAGIR AVEC L'API ---------- */
const API_URL = 'http://localhost:3000/api/teddies';

/* ---------- Récupère la liste des oursons ---------- */
export async function getTeddies(){
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

/* ---------- Récupère un ourson par son id ---------- */
export async function getTeddie(id){
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok){
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

/* ---------- Envoie la commande à l'API et récupère l'id de commande ---------- */
export async function orderTeddies(products){
  const response= await fetch(`${API_URL}/order`,
    {method: "POST",
      headers: {"Content-Type":"application/json"},
      body:JSON.stringify(products)
    }
  );
  if (!response.ok){
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}