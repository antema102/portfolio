(() => {
  "use strict";

  const EMAILJS = {
    script: "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js",
    publicKey: "ct_m2_xSgsXc5Osce",
    service: "service_v02c1ny",
    templateAdmin: "template_ak8sug8",
    templateVisiteur: "template_hnq21th",
  };

  const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
  const $$ = (selecteur, racine = document) => [...racine.querySelectorAll(selecteur)];
  const texteDe = (element) => element.textContent.replace(/\s+/g, " ").trim();

  const creer = (balise, proprietes = {}, ...enfants) => {
    const element = Object.assign(document.createElement(balise), proprietes);
    element.append(...enfants);
    return element;
  };

  /* ---------- Thème ---------- */

  const racine = document.documentElement;
  const boutonTheme = $("#theme");

  const refleterTheme = () =>
    boutonTheme.setAttribute("aria-pressed", String(racine.classList.contains("sombre")));

  boutonTheme.addEventListener("click", () => {
    const sombre = racine.classList.toggle("sombre");
    try {
      localStorage.setItem("darkMode", sombre ? "enabled" : "disabled");
    } catch {
      // Stockage bloqué : le choix vaut seulement pour cette visite.
    }
    refleterTheme();
  });
  refleterTheme();

  /* ---------- Rubrique courante dans la navigation ---------- */

  const liens = new Map($$(".nav__liens a").map((lien) => [lien.hash.slice(1), lien]));
  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const { target, isIntersecting } of entrees) {
        const lien = liens.get(target.id);
        if (isIntersecting) lien.setAttribute("aria-current", "true");
        else lien.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-45% 0px -54% 0px" }
  );
  for (const id of liens.keys()) observateur.observe(document.getElementById(id));

  /* ---------- Extraction ----------
     Chaque élément de la page qui porte des attributs data-champ devient une ligne.
     Un sélecteur libre, sans data-champ, donne la balise et le texte. */

  const LIGNES_MAX = 50;
  const CHAMPS_LISTE = ["technologies", "outils"];
  // Le premier champ présent renvoie à l'élément d'origine.
  const ORDRE = ["poste", "projet", "domaine", "diplôme", "client", "période", "début", "fin", "entreprise"];

  const zone = $("#resultat");
  const etat = $("#etat");
  const champSelecteur = $("#selecteur");
  const nettoyage = $("#nettoyer");
  const choix = $$(".choix button");
  const exports = $$("[data-export]");

  let elements = [];
  let nomFichier = "experience";

  const extraireElement = (element) => {
    const champs = $$("[data-champ]", element);
    if (!champs.length) {
      const ligne = { balise: element.localName, texte: texteDe(element) };
      if (element.href) ligne.lien = element.href;
      return ligne;
    }
    return Object.fromEntries(
      champs.map((champ) => [
        champ.dataset.champ,
        champ.dataset.champ === "lien" ? champ.href : texteDe(champ),
      ])
    );
  };

  // « 03/2024 – 09/2024 » devient { début: "2024-03", fin: "2024-09" }
  const nettoyerPeriode = (periode) => {
    const dates = [...periode.matchAll(/(?:(\d{2})\/)?(\d{4})/g)].map(([, mois, annee]) =>
      mois ? `${annee}-${mois}` : annee
    );
    const enCours = /actuel/i.test(periode);
    return { début: dates[0] ?? null, fin: enCours ? null : dates.at(-1) ?? null };
  };

  const nettoyerLigne = (ligne) => {
    const propre = {};
    for (const [champ, valeur] of Object.entries(ligne)) {
      if (champ === "période") Object.assign(propre, nettoyerPeriode(valeur));
      else if (CHAMPS_LISTE.includes(champ)) propre[champ] = valeur.split(/\s*,\s*/);
      else propre[champ] = valeur;
    }
    return propre;
  };

  const lireDonnees = () => {
    const brutes = elements.map(extraireElement);
    const lignes = nettoyage.checked ? brutes.map(nettoyerLigne) : brutes;
    const colonnes = [...new Set(lignes.flatMap(Object.keys))];
    // Toutes les lignes n'ont pas tous les champs : l'ordre de la page ne suffit pas.
    const rang = (colonne) => ORDRE.indexOf(colonne) + 1 || ORDRE.length + 1;
    colonnes.sort((a, b) => rang(a) - rang(b));
    return { lignes, colonnes };
  };

  const versTexte = (valeur) =>
    Array.isArray(valeur) ? valeur.join(", ") : valeur == null ? "" : String(valeur);

  const afficherMessage = (message) => {
    zone.replaceChildren(creer("p", { className: "resultat__message", textContent: message }));
    etat.textContent = "";
    for (const bouton of exports) bouton.disabled = true;
  };

  const accorder = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? "s" : ""}`;

  const afficher = () => {
    const { lignes, colonnes } = lireDonnees();
    const nettoyees = (colonne) =>
      nettoyage.checked && ["début", "fin", ...CHAMPS_LISTE].includes(colonne);

    const entete = creer(
      "tr",
      {},
      ...colonnes.map((colonne) => creer("th", { scope: "col", textContent: colonne }))
    );

    const corps = lignes.slice(0, LIGNES_MAX).map((ligne, rang) => {
      const cellules = colonnes.map((colonne, index) => {
        const texte = versTexte(ligne[colonne]);
        const cellule = creer("td", { title: texte });
        if (nettoyees(colonne)) cellule.classList.add("propre");
        if (index === 0) {
          cellule.append(creer("button", { type: "button", textContent: texte || "(vide)" }));
        } else if (texte) {
          // Après nettoyage, une liste n'est plus un texte mais plusieurs valeurs.
          cellule.textContent = Array.isArray(ligne[colonne])
            ? `${accorder(ligne[colonne].length, "valeur")} : ${texte}`
            : texte;
        } else {
          cellule.classList.add("vide");
          cellule.textContent = colonne === "fin" ? "en cours" : "–";
        }
        return cellule;
      });
      const rangee = creer("tr", {}, ...cellules);
      rangee.style.setProperty("--rang", rang);
      rangee.addEventListener("click", () => {
        if (String(getSelection())) return;
        inspecter(elements[rang], $("button", rangee));
      });
      return rangee;
    });

    zone.replaceChildren(
      creer("table", {}, creer("thead", {}, entete), creer("tbody", {}, ...corps))
    );
    zone.scrollTo(0, 0);

    etat.textContent =
      lignes.length > LIGNES_MAX
        ? `${lignes.length} lignes, les ${LIGNES_MAX} premières affichées`
        : `${accorder(lignes.length, "ligne")}, ${accorder(colonnes.length, "colonne")}`;
    for (const bouton of exports) bouton.disabled = false;
  };

  const extraire = () => {
    const selecteur = champSelecteur.value.trim();
    const predefini = choix.find((bouton) => bouton.dataset.selecteur === selecteur);
    for (const bouton of choix) bouton.setAttribute("aria-pressed", String(bouton === predefini));
    nomFichier = predefini
      ? texteDe(predefini).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      : "extraction";

    retirerCalque();
    zone.classList.remove("resultat--arrivee");

    if (!selecteur) {
      afficherMessage("Écrivez un sélecteur CSS, par exemple h3 ou .projet a.");
      return;
    }
    try {
      // L'extracteur et ses propres éléments ne font pas partie des données.
      elements = $$(selecteur, $("#contenu")).filter((element) => !element.closest("#extracteur"));
    } catch {
      afficherMessage(`« ${selecteur} » n’est pas un sélecteur CSS valide. Essayez h3 ou .projet a.`);
      return;
    }
    if (!elements.length) {
      afficherMessage(`Aucun élément de la page ne correspond à « ${selecteur} ». Essayez h3 ou .projet a.`);
      return;
    }
    afficher();
  };

  for (const bouton of choix) {
    bouton.addEventListener("click", () => {
      champSelecteur.value = bouton.dataset.selecteur;
      extraire();
    });
  }
  $("#requete").addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    extraire();
  });
  nettoyage.addEventListener("change", () => {
    zone.classList.remove("resultat--arrivee");
    if ($("table", zone)) afficher();
  });

  /* ---------- Export ---------- */

  const versCsv = ({ lignes, colonnes }) => {
    const proteger = (valeur) => `"${versTexte(valeur).replaceAll('"', '""')}"`;
    const rangees = [colonnes, ...lignes.map((ligne) => colonnes.map((c) => ligne[c]))];
    // Point-virgule et BOM : Excel en français ouvre le fichier sans réglage.
    return "\uFEFF" + rangees.map((rangee) => rangee.map(proteger).join(";")).join("\r\n");
  };

  for (const bouton of exports) {
    bouton.addEventListener("click", () => {
      const format = bouton.dataset.export;
      const donnees = lireDonnees();
      const contenu = format === "csv" ? versCsv(donnees) : JSON.stringify(donnees.lignes, null, 2);
      const type = format === "csv" ? "text/csv;charset=utf-8" : "application/json";
      const url = URL.createObjectURL(new Blob([contenu], { type }));
      creer("a", { href: url, download: `antema-${nomFichier}.${format}` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* ---------- Calque d'inspection ---------- */

  let calque = null;
  let origine = null;

  function retirerCalque({ revenir = false } = {}) {
    if (!calque) return;
    calque.remove();
    calque = null;
    if (revenir && origine?.isConnected) {
      origine.focus({ preventScroll: true });
      $("#extracteur").scrollIntoView({ block: "center" });
    }
  }

  function inspecter(element, bouton) {
    retirerCalque();
    origine = bouton;

    const boite = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const cotes = ["Top", "Right", "Bottom", "Left"];
    const marge = cotes.map((cote) => Math.max(0, parseFloat(style[`margin${cote}`])));
    const padding = cotes.map((cote) => parseFloat(style[`padding${cote}`]));
    const px = (valeurs) => valeurs.map((valeur) => `${valeur}px`).join(" ");

    const retour = creer("button", { type: "button", textContent: "Revenir aux données" });
    retour.addEventListener("click", () => retirerCalque({ revenir: true }));

    const classe = element.classList[0];
    const nom = creer("code", {}, element.localName);
    if (classe) nom.append(creer("span", { textContent: `.${classe}` }));
    const taille = creer("span", {
      textContent: `${Math.round(boite.width)} × ${Math.round(boite.height)}`,
    });

    const couche = (nomClasse, styles) => {
      const div = creer("div", { className: nomClasse });
      Object.assign(div.style, styles);
      return div;
    };

    calque = creer(
      "div",
      { className: "calque" },
      couche("calque__marge", {
        inset: px(marge.map((valeur) => -valeur)),
        borderWidth: px(marge),
      }),
      couche("calque__padding", { borderWidth: px(padding) }),
      couche("calque__contenu", { inset: px(padding) }),
      creer("div", { className: "calque__fiche" }, nom, taille, retour)
    );
    Object.assign(calque.style, {
      top: `${boite.top + scrollY}px`,
      left: `${boite.left + scrollX}px`,
      width: `${boite.width}px`,
      height: `${boite.height}px`,
    });
    document.body.append(calque);

    // Place l'élément sous l'en-tête collant, avec de la place pour la fiche.
    const haut = boite.height < innerHeight * 0.7 ? (innerHeight - boite.height) / 2 : 150;
    scrollTo({ top: boite.top + scrollY - Math.max(haut, 150) });
    retour.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape") retirerCalque({ revenir: true });
  });
  document.addEventListener("click", (evenement) => {
    if (calque && !calque.contains(evenement.target) && !zone.contains(evenement.target)) {
      retirerCalque();
    }
  });
  addEventListener("resize", () => retirerCalque());

  // Première extraction : les lignes arrivent une à une, une seule fois.
  extraire();
  zone.classList.add("resultat--arrivee");

  /* ---------- Visionneuse de captures ---------- */

  const visionneuse = $("#visionneuse");
  let captures = [];
  let position = 0;

  const montrer = (index) => {
    position = (index + captures.length) % captures.length;
    const miniature = $("img", captures[position]);
    const image = $("img", visionneuse);
    image.src = captures[position].href;
    image.alt = miniature.alt;
    $("p", visionneuse).textContent = `${miniature.alt} (${position + 1} sur ${captures.length})`;
  };

  for (const galerie of $$(".galerie")) {
    const vues = $$("a", galerie);
    for (const [index, vue] of vues.entries()) {
      vue.addEventListener("click", (evenement) => {
        if (evenement.ctrlKey || evenement.metaKey || evenement.shiftKey) return;
        evenement.preventDefault();
        captures = vues;
        montrer(index);
        visionneuse.showModal();
      });
    }
  }
  visionneuse.addEventListener("click", ({ target }) => {
    if (target.dataset.pas) montrer(position + Number(target.dataset.pas));
    else if (target === visionneuse || "fermer" in target.dataset) visionneuse.close();
  });
  visionneuse.addEventListener("keydown", ({ key }) => {
    if (key === "ArrowLeft") montrer(position - 1);
    if (key === "ArrowRight") montrer(position + 1);
  });

  /* ---------- Formulaire de contact ---------- */

  const formulaire = $("#contactForm");
  const envoiEtat = $("#envoi-etat");
  const boutonEnvoi = $("button[type=submit]", formulaire);
  const champs = $$("input, textarea", formulaire);

  const annoncer = (message, erreur = false) => {
    envoiEtat.textContent = message;
    envoiEtat.classList.toggle("est-erreur", erreur);
  };

  const verifier = (champ) => {
    champ.value = champ.type === "email" ? champ.value.trim() : champ.value;
    const vide = !champ.value.trim();
    const invalide = champ.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(champ.value);
    const message = vide ? champ.dataset.vide : invalide ? champ.dataset.invalide : "";

    const id = `${champ.id}-erreur`;
    document.getElementById(id)?.remove();
    if (message) {
      champ.setAttribute("aria-invalid", "true");
      champ.setAttribute("aria-describedby", id);
      champ.after(creer("p", { id, className: "champ__erreur", textContent: message }));
    } else {
      champ.removeAttribute("aria-invalid");
      champ.removeAttribute("aria-describedby");
    }
    return !message;
  };

  for (const champ of champs) {
    champ.addEventListener("input", () => {
      if (champ.hasAttribute("aria-invalid")) verifier(champ);
    });
  }

  // EmailJS n'est chargé qu'au moment où quelqu'un commence à écrire.
  let chargement = null;
  const chargerEmailJs = () => {
    chargement ??= new Promise((resoudre, rejeter) => {
      const script = creer("script", { src: EMAILJS.script });
      script.onload = () => {
        window.emailjs.init({ publicKey: EMAILJS.publicKey });
        resoudre(window.emailjs);
      };
      script.onerror = () => {
        chargement = null;
        script.remove();
        rejeter(new Error("EmailJS n’a pas pu être chargé"));
      };
      document.head.append(script);
    });
    return chargement;
  };
  formulaire.addEventListener("focusin", () => chargerEmailJs().catch(() => {}), { once: true });

  formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    annoncer("");
    const invalides = champs.filter((champ) => !verifier(champ));
    if (invalides.length) {
      invalides[0].focus();
      return;
    }

    boutonEnvoi.disabled = true;
    annoncer("Envoi en cours…");
    try {
      const emailjs = await chargerEmailJs();
      await emailjs.sendForm(EMAILJS.service, EMAILJS.templateAdmin, formulaire);
      // Le message est arrivé : un échec de l'accusé de réception n'est pas un échec d'envoi.
      await emailjs
        .sendForm(EMAILJS.service, EMAILJS.templateVisiteur, formulaire)
        .catch((erreur) => console.error("Accusé de réception non envoyé :", erreur));
      formulaire.reset();
      annoncer("Message envoyé. Je vous réponds dès que possible.");
    } catch (erreur) {
      console.error("Envoi impossible :", erreur);
      annoncer(
        "Le message n’est pas parti. Réessayez dans un instant, ou contactez-moi sur LinkedIn.",
        true
      );
    } finally {
      boutonEnvoi.disabled = false;
    }
  });
})();
