/* Notification en bas à droite (remplace alert) */

let zone;

function getZone() {
  if (!zone) {
    zone = document.createElement("div");
    zone.className = "toasts";
    zone.setAttribute("role", "status");
    zone.setAttribute("aria-live", "polite");
    document.body.append(zone);
  }
  return zone;
}

export function afficherToast({ titre, texte, image, lien, duree = 4000 }) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    ${image ? `<img class="toast-img" src="${image}" alt="">` : ""}
    <div class="toast-corps">
      <p class="toast-titre">${titre}</p>
      ${texte ? `<p class="toast-texte">${texte}</p>` : ""}
      ${lien ? `<a class="toast-lien" href="${lien.href}">${lien.texte} →</a>` : ""}
    </div>
    <button type="button" class="toast-fermer" aria-label="Fermer">×</button>
    <span class="toast-barre" style="animation-duration:${duree}ms"></span>`;

  getZone().append(toast);

  let timer;
  const fermer = () => {
    clearTimeout(timer);
    toast.classList.add("toast-sortie");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 400); 
  };
  const demarrer = () => { timer = setTimeout(fermer, duree); };

  toast.querySelector(".toast-fermer").addEventListener("click", fermer);
  /* ---------- Pause la disparition du toast quand on passe la souris dessus ---------- */
    toast.addEventListener("mouseenter", () => {
    clearTimeout(timer);
    toast.classList.add("toast-pause");
  });
  /* ---------- Reprend la disparition du toast quand on quitte la souris ---------- */
  toast.addEventListener("mouseleave", () => {
    toast.classList.remove("toast-pause");
    const barre = toast.querySelector(".toast-barre");
    barre.style.animation = "none";
    barre.offsetWidth; 
    barre.style.animation = "";
    demarrer();
  });

  demarrer();
}
