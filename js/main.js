/* Messages in the page language: French by default, English when <html lang="en"> */
var MSG = (function () {
  "use strict";
  var link = document.querySelector('a[href^="mailto:"]');
  var email = link ? link.textContent.trim() : "";
  if (document.documentElement.lang === "en") {
    return {
      lang: "en",
      menuOpen: "Open the menu",
      menuClose: "Close the menu",
      formEmpty: "Fill in all four fields to send the message.",
      formBadEmail: "This email address isn’t valid.",
      formNoService: "Sending isn’t working right now. Write to " + email + ".",
      formSending: "Sending…",
      formSent: "Message sent. You’ll get a copy by email.",
      formFailed: "The message wasn’t sent. Try again or write to " + email + ".",
      formSend: "Send",
      botDown: "The assistant isn’t answering right now.",
      botBusy: "Too many questions at once. Try again in a few minutes.",
      botWrite: " You can write to " + email + "."
    };
  }
  return {
    lang: "fr",
    menuOpen: "Ouvrir le menu",
    menuClose: "Fermer le menu",
    formEmpty: "Remplissez les quatre champs pour envoyer le message.",
    formBadEmail: "Cette adresse email n’est pas valide.",
    formNoService: "L’envoi ne marche pas pour le moment. Écrivez à " + email + ".",
    formSending: "Envoi…",
    formSent: "Message envoyé. Vous recevrez une copie par email.",
    formFailed: "Le message n’est pas parti. Réessayez ou écrivez à " + email + ".",
    formSend: "Envoyer",
    botDown: "L’assistant ne répond pas pour le moment.",
    botBusy: "",
    botWrite: " Vous pouvez écrire à " + email + "."
  };
})();

(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu */
  var navBar = document.querySelector(".nav");
  var burger = document.querySelector(".burger");
  function setMenu(open) {
    navBar.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? MSG.menuClose : MSG.menuOpen);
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
    if (!name || !email || !subject || !message) { show(MSG.formEmpty, "err"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { show(MSG.formBadEmail, "err"); return; }
    if (typeof emailjs === "undefined") { show(MSG.formNoService, "err"); return; }

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = MSG.formSending; show("");
    emailjs.init({ publicKey: "ct_m2_xSgsXc5Osce" });
    emailjs.sendForm("service_v02c1ny", "template_ak8sug8", form)
      .then(function () { return emailjs.sendForm("service_v02c1ny", "template_hnq21th", form); })
      .then(function () { show(MSG.formSent, "ok"); form.reset(); })
      .catch(function (err) { console.error("EmailJS", err); show(MSG.formFailed, "err"); })
      .finally(function () { btn.disabled = false; btn.textContent = MSG.formSend; });
  });
})();

/* Assistant du portfolio (Gemini via une fonction Vercel) */
(function () {
  "use strict";
  var meta = document.querySelector('meta[name="chat-api"]');
  var api = meta && meta.content.trim();
  var root = document.querySelector(".assistant");
  if (!api || !root) return;           // pas configuré : le bouton reste caché
  root.hidden = false;

  var toggle = root.querySelector(".assistant-toggle");
  var panel = root.querySelector(".assistant-panel");
  var log = root.querySelector(".assistant-log");
  var form = root.querySelector(".assistant-form");
  var input = form.querySelector("input");
  var send = form.querySelector("button");
  var suggest = root.querySelector(".assistant-suggest");
  var history = [];
  var busy = false;

  function open(state) {
    panel.hidden = !state;
    toggle.hidden = state;
    toggle.setAttribute("aria-expanded", String(state));
    if (state) input.focus(); else toggle.focus();
  }
  toggle.addEventListener("click", function () { open(true); });
  root.querySelector(".assistant-close").addEventListener("click", function () { open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) open(false); });

  function add(text, cls) {
    var p = document.createElement("p");
    p.className = "msg " + cls;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  // The server answers in French: its message is shown only on the French page.
  // Anything else (no JSON body, network error) gets the generic message.
  function errorText(err) {
    if (MSG.lang === "fr" && err.status && err.message) return err.message;
    if (err.status === 429 && MSG.botBusy) return MSG.botBusy;
    return MSG.botDown;
  }

  function ask(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true; send.disabled = true; suggest.hidden = true;
    add(text, "user");
    history.push({ role: "user", text: text });
    var wait = add("…", "bot typing");

    fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-12) })
    })
      .then(function (r) {
        return r.json().then(function (d) { return d || {}; }, function () { return {}; }).then(function (d) {
          if (r.ok && d.reply) return d.reply;
          var err = new Error(typeof d.error === "string" ? d.error : "");
          err.status = r.status;
          throw err;
        });
      })
      .then(function (reply) {
        wait.remove();
        add(reply, "bot");
        history.push({ role: "assistant", text: reply });
      })
      .catch(function (err) {
        wait.remove();
        history.pop();
        add(errorText(err) + MSG.botWrite, "bot err");
      })
      .finally(function () { busy = false; send.disabled = false; input.focus(); });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); var t = input.value; input.value = ""; ask(t); });
  suggest.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });
})();
