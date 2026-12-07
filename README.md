# Teddies – Boutique d'oursons en ligne

Site e-commerce de vente d'oursons en peluche : catalogue, fiche produit, panier et passage de commande.

## Structure

```
backend/   API Node.js / Express + MongoDB (oursons, caméras, meubles)
front/     Site en HTML / JavaScript (modules ES), sans framework
```

- **front/index.html** : liste des oursons
- **front/product.html** : fiche produit, ajout au panier
- **front/panier.html** : panier (stocké dans le `localStorage`) et formulaire de commande

## Lancer le projet

### 1. Backend

```bash
cd backend
npm install
node server.js
```

L'API écoute sur `http://localhost:3000` (port modifiable via la variable `PORT`).

### 2. Front

Le front utilise des modules ES : il doit être servi en HTTP (pas en `file://`).
Par exemple avec l'extension VS Code **Live Server** sur `front/index.html`, ou :

```bash
npx serve front
```

## API utilisée

| Méthode | Route                 | Description                                  |
|---------|-----------------------|----------------------------------------------|
| GET     | `/api/teddies`        | Liste des oursons                            |
| GET     | `/api/teddies/:id`    | Détail d'un ourson                           |
| POST    | `/api/teddies/order`  | Envoie `{ contact, products }`, renvoie un `orderId` |
