(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu */
  var navBar = document.querySelector(".nav");
  var burger = document.querySelector(".burger");
  function setMenu(open) {
    navBar.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  burger.addEventListener("click", function () { setMenu(!navBar.classList.contains("open")); });
  navBar.querySelectorAll("#menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) { if (!navBar.contains(e.target)) setMenu(false); });

  /* Hero collage follows the pointer a little */
  var collage = document.querySelector(".collage");
  if (collage && !reduce && window.matchMedia("(pointer: fine)").matches) {
    var shots = collage.querySelectorAll(".shot");
    var hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      shots.forEach(function (s) {
        var d = +s.dataset.depth;
        s.style.transform = "translate(" + (-x * d) + "px," + (-y * d) + "px) rotate(var(--r))";
      });
    });
    hero.addEventListener("pointerleave", function () {
      shots.forEach(function (s) { s.style.transform = ""; });
    });
  }

  /* Enlarge a screenshot */
  var viewer = document.querySelector(".viewer");
  var viewerImg = viewer.querySelector("img");
  document.querySelectorAll(".zoom").forEach(function (btn) {
    btn.addEventListener("click", function () {
      viewerImg.src = btn.dataset.full;
      viewerImg.alt = btn.querySelector("img").alt;
      if (viewer.showModal) viewer.showModal(); else window.open(btn.dataset.full, "_blank");
    });
  });
  viewer.querySelector(".viewer-close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });

  /* Contact form with EmailJS */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  function show(msg, kind) { status.textContent = msg; status.className = "form-status" + (kind ? " " + kind : ""); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.from_name.value.trim(), email = f.reply_to.value.trim();
    var subject = f.subject.value.trim(), message = f.message.value.trim();
    if (!name || !email || !subject || !message) { show("Remplissez les quatre champs pour envoyer le message.", "err"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { show("Cette adresse email n’est pas valide.", "err"); return; }
    if (typeof emailjs === "undefined") { show("L’envoi ne marche pas pour le moment. Écrivez à antema103@gmail.com.", "err"); return; }

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Envoi…"; show("");
    emailjs.init({ publicKey: "9BYTqlM8GgIn1_e1o" });
    emailjs.sendForm("service_v02c1ny", "template_ak8sug8", form)
      .then(function () { return emailjs.sendForm("service_v02c1ny", "template_hnq21th", form); })
      .then(function () { show("Message envoyé. Vous recevrez une copie par email.", "ok"); form.reset(); })
      .catch(function (err) { console.error("EmailJS", err); show("Le message n’est pas parti. Réessayez ou écrivez à antema103@gmail.com.", "err"); })
      .finally(function () { btn.disabled = false; btn.textContent = "Envoyer"; });
  });
})();
