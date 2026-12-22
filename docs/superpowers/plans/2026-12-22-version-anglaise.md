# Version anglaise : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objectif :** publier une copie anglaise du portfolio à `/portfolio/en/`, reliée à la page française par un sélecteur `FR | EN`.

**Architecture :**
- `en/index.html` est une copie traduite de `index.html`. Elle réutilise `css/`, `js/`, `img/`, `fonts/` et `cv/` avec des chemins `../`.
- `js/main.js` choisit ses messages d'après `<html lang>` et lit l'adresse email dans le lien `mailto:` de la page.
- Aucun changement côté Vercel.

**Technique :** HTML, CSS et JavaScript sans dépendance ni étape de build. Les tests sont des scénarios Node pour le pilote Chrome du dossier temporaire.

**Spec :** `docs/superpowers/specs/2026-12-22-version-anglaise-design.md`

## Contraintes globales

- Le français reste la langue par défaut. Pas de détection de la langue du navigateur ni de redirection.
- Pas de changement de `api/chat.js`.
- L'anglais dit exactement ce que dit le français : aucune compétence ni aucun projet en plus.
- Les identifiants de section (`#travaux`, `#parcours`, `#competences`, `#contact`, `#top`, `#contenu`) restent les mêmes dans les deux pages.
- Les attributs `name` du formulaire (`from_name`, `reply_to`, `subject`, `message`) ne changent pas.
- CV en anglais : « CV (French) » dans la barre et « Download CV (French) » en haut de page, vers `../cv/CV-Antema-Andriamihaja.pdf`.
- Le texte anglais n'utilise pas de pronom pour Antema : écrire « Antema », par exemple « What are Antema’s skills? ».
- Pas de push sans demande explicite d'Antema.

## Points de vigilance

1. **Barre de menu étroite (320 px, et 700 px avant le passage au menu mobile) :** le sélecteur, le CV et le bouton du menu tiennent sur une ligne, sans défilement horizontal, dans les deux langues. Testé aux tâches 1 et 2.
2. **Agrandissement d'une capture sur la page anglaise :** `data-full` doit pointer vers `../img/…`. Testé à la tâche 2.
3. **Erreurs françaises du serveur sur la page anglaise :** `api/chat.js` répond en français. La page anglaise ne doit jamais afficher ce texte. Testé à la tâche 3.
4. **Réponse d'erreur qui n'est pas du JSON** (page HTML de délai dépassé de Vercel) : afficher le message générique, pas une erreur d'analyse JSON. Testé à la tâche 3.
5. **Divergence entre les deux pages :** l'anglais garde les mêmes images, liens externes, sections et éléments de liste que le français. Testé à la tâche 2.

## Outil de test

Le pilote se trouve dans `C:/Users/antem/AppData/Local/Temp/claude/s/073461518355/scratchpad/cdp.js`, noté `$S/cdp.js` ci-dessous. Les scénarios vont dans `$S/`.

Lancement : `node $S/cdp.js $S/shots $S/<scenario>.js C:/Users/antem/Desktop/portfolio`, puis `rm -rf $S/prof-*`.

Un scénario exporte `async h => {}`, avec :
- `h.go(url?)` : charge la page, par défaut `h.base` (la racine du site) ;
- `h.size(w, h, mobile)`, `h.ev(js)` (évalue dans la page et renvoie la valeur), `h.sleep(ms)`, `h.shot(nom)` ;
- `h.miss` : la liste des chemins en 404.

Chaque scénario commence par :

```js
const a=(n,c,x='')=>console.log((c?'ok   ':'FAIL ')+n,x);
```

Un scénario réussit quand aucune ligne ne commence par `FAIL`.

---

### Task 1: sélecteur de langue sur la page française

**Fichiers :**
- Modifier : `index.html` (`<head>`, et `<header class="nav">` entre `</nav>` et `.nav-cv`)
- Modifier : `css/style.css` (bloc Nav et media query 680px)
- Modifier : `$S/cdp.js` ligne 5, outil seulement : servir `index.html` pour tout chemin finissant par `/`
- Test : `$S/t1-selecteur.js`

**Interfaces :**
- Produit, et la tâche 2 recopie ce balisage :

  ```html
  <div class="lang" role="group" aria-label="Langue">
    <span aria-current="true">FR</span>
    <a href="en/" hreflang="en" lang="en" aria-label="English version">EN</a>
  </div>
  ```

- Produit aussi les trois `<link rel="alternate" hreflang>` du `<head>`.

- [ ] **Étape 1 : commiter la spec et ce plan**

```bash
git add docs/superpowers && git commit -m "Spec et plan de la version anglaise"
```

- [ ] **Étape 2 : corriger l'outil**

À la ligne 5 de `$S/cdp.js`, remplacer `if(p==='/')p='/index.html'` par `if(p.endsWith('/'))p+='index.html'`.

- [ ] **Étape 3 : écrire le test `$S/t1-selecteur.js`**

```js
module.exports=async h=>{const {ev}=h;
 for (const [w,m] of [[1440,false],[1000,false],[700,false],[390,true],[320,true]]) {
  await h.size(w,900,m); await h.go();
  a(w+' sélecteur visible', await ev(`(()=>{const l=document.querySelector('.nav .lang');return !!l&&l.offsetWidth>0})()`));
  a(w+' pas de défilement horizontal', await ev(`document.documentElement.scrollWidth<=innerWidth`));
  a(w+' barre sur une ligne', await ev(`document.querySelector('.nav').offsetHeight<64`));
 }
 a('FR marqué courant', await ev(`document.querySelector('.lang [aria-current]').textContent.trim()`)==='FR');
 a('lien EN', await ev(`(()=>{const e=document.querySelector('.lang a');return e.getAttribute('href')==='en/'&&e.hreflang==='en'&&e.lang==='en'})()`));
 a('hreflang', await ev(`[...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l=>l.hreflang+'='+l.href).join()`)
   ==='fr=https://antema102.github.io/portfolio/,en=https://antema102.github.io/portfolio/en/,x-default=https://antema102.github.io/portfolio/');
 await h.shot('t1-320');
};
```

- [ ] **Étape 4 : lancer le test, il doit échouer**

Attendu : `FAIL 1440 sélecteur visible`, et le test hreflang en `FAIL`.

- [ ] **Étape 5 : ajouter le balisage et le style**

1. Insérer le bloc `.lang` (voir Interfaces) dans `index.html`, entre `</nav>` et `.nav-cv`.
2. Dans le `<head>`, ajouter `<link rel="alternate" hreflang="…" href="…">` pour `fr` puis `en` puis `x-default`, avec les URL du test.
3. Dans `css/style.css`, styler `.lang` :
   - une rangée de deux pastilles à 14px, en `white-space: nowrap` ;
   - la langue courante en `var(--text)` et en gras ;
   - le lien en `var(--muted)`, qui passe à `var(--text)` au survol ;
   - un séparateur fin `var(--line)` entre les deux ;
   - une hauteur de clic d'au moins 32px.

Sous 680px, l'ordre en flex donne `marque … FR|EN [CV] [≡]` : `.brand` garde `margin-right: auto` et `.lang` reste à `order: 0`. Ne pas utiliser `<nav>` pour le sélecteur : `.nav nav` est masqué sur mobile.

- [ ] **Étape 6 : relancer le test, il doit passer**

Attendu : aucune ligne `FAIL`. Regarder aussi `$S/shots/t1-320.png`.

- [ ] **Étape 7 : commiter**

```bash
git add index.html css/style.css && git commit -m "Ajoute le sélecteur de langue FR | EN"
```

---

### Task 2: page anglaise

**Fichiers :**
- Créer : `en/index.html`, en copiant `index.html`
- Modifier : `css/style.css`, seulement si le repli de l'étape 6 sert
- Modifier : `CLAUDE.md` (Overview et Content notes)
- Test : `$S/t2-anglais.js`

**Interfaces :**
- Consomme : le bloc `.lang` et les liens `hreflang` de la tâche 1.
- Produit : `en/index.html` avec `<html lang="en">`. La tâche 3 s'appuie sur cet attribut et sur le lien `mailto:` de la section contact.

- [ ] **Étape 1 : écrire le test `$S/t2-anglais.js`**

```js
module.exports=async h=>{const {ev,sleep}=h; const EN=h.base+'en/';
 const sig=`JSON.stringify({img:[...document.images].map(i=>i.getAttribute('src').replace(/^\\.\\.\\//,'')),
   ext:[...document.querySelectorAll('a[href^="http"],a[href^="mailto"],a[href^="tel"]')].map(e=>e.href),
   sec:[...document.querySelectorAll('section[id]')].map(s=>s.id),li:document.querySelectorAll('main li').length,zoom:document.querySelectorAll('.zoom').length})`;
 await h.size(1440,900); await h.go(); const fr=await ev(sig);
 await h.go(EN); await ev(`document.querySelectorAll('img').forEach(i=>i.loading='eager')`); await sleep(1500);
 a('lang en', await ev(`document.documentElement.lang`)==='en');
 a('même structure que FR', await ev(sig)===fr);
 a('images chargées', await ev(`[...document.images].every(i=>!i.getAttribute('src')||i.naturalWidth>0)`));
 a('police chargée', await ev(`document.fonts.check('16px Instrument')`));
 a('aucun 404 hors favicon', h.miss.filter(p=>p!=='/favicon.ico').length===0, JSON.stringify(h.miss));
 const txt=await ev(`(()=>{const ok=e=>!e.closest('[lang="fr"]');
   const attrs=[...document.querySelectorAll('[alt],[aria-label],[placeholder],meta[name=description],meta[property^="og:"]')].filter(ok)
     .map(e=>[e.getAttribute('alt'),e.getAttribute('aria-label'),e.getAttribute('placeholder'),e.getAttribute('content')].filter(Boolean).join(' '));
   return [document.title,document.body.innerText,...[...document.querySelectorAll('.assistant,.viewer')].map(e=>e.textContent),...attrs].join('\\n')})()`);
 const hits=txt.match(/[àâçéèêëîïôûùœ]|\b(le|la|les|des|du|et|avec|pour|sur|une|vous|mes)\b/gi);
 a('aucun texte français', !hits, JSON.stringify(hits));
 a('CV (French)', await ev(`[...document.querySelectorAll('a[href="../cv/CV-Antema-Andriamihaja.pdf"]')].map(e=>e.textContent.trim()).join('|')`)==='CV (French)|Download CV (French)');
 a('EN courant, lien FR', await ev(`(()=>{const e=document.querySelector('.lang a');return document.querySelector('.lang [aria-current]').textContent.trim()==='EN'&&e.getAttribute('href')==='../'&&e.hreflang==='fr'&&e.lang==='fr'})()`));
 a('hreflang identiques', await ev(`[...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l=>l.hreflang+'='+l.href).join()`)
   ==='fr=https://antema102.github.io/portfolio/,en=https://antema102.github.io/portfolio/en/,x-default=https://antema102.github.io/portfolio/');
 await ev(`document.querySelector('.zoom').click()`); await sleep(600);
 a('capture agrandie', await ev(`document.querySelector('.viewer').open&&document.querySelector('.viewer img').naturalWidth>0`));
 await ev(`document.querySelector('.viewer').close()`);
 for (const [w,m] of [[1000,false],[700,false],[390,true],[320,true]]) {
  await h.size(w,900,m); await h.go(EN);
  a(w+' pas de défilement horizontal', await ev(`document.documentElement.scrollWidth<=innerWidth`));
  a(w+' barre sur une ligne', await ev(`document.querySelector('.nav').offsetHeight<64`));
 }
 await h.shot('t2-en-320');
 await h.size(1440,900); await h.go(EN); await ev(`document.querySelector('.lang a').click()`); await sleep(1500);
 a('retour au français', await ev(`location.pathname==='/'&&document.documentElement.lang==='fr'`));
};
```

- [ ] **Étape 2 : lancer le test, il doit échouer**

Attendu : `FAIL lang en`, avec un 404 sur `/en/index.html`.

- [ ] **Étape 3 : copier la page et corriger les chemins**

```bash
mkdir -p en && cp index.html en/index.html
sed -i -E 's/="(css|js|img|cv|fonts)\//="..\/\1\//g' en/index.html
```

Vérifier avec `grep -nE '="(css|js|img|cv|fonts)/' en/index.html`, qui ne doit rien renvoyer. Garder la ligne `mailto:` de la copie telle quelle.

- [ ] **Étape 4 : traduire `en/index.html`**

Passer `<html lang="fr">` à `lang="en"`.

Traduire tout le texte visible, `<title>`, la meta description, `og:title`, chaque `alt` et chaque `aria-label`, y compris l'assistant et la fenêtre d'agrandissement.

Ne pas traduire les noms propres : bandeau défilant, entreprises, technologies, URL.

Glossaire à respecter :

| Français | Anglais |
|---|---|
| Travaux / Parcours / Compétences / Contact | Work / Experience / Skills / Contact |
| Développeur web et mobile | Web and mobile developer |
| Aller au contenu | Skip to content |
| Ouvrir le menu | Open the menu |
| Voir mes travaux | See my work |
| CDI / CDD / stage | permanent contract / fixed-term contract / internship |
| aujourd’hui (dates) | present |
| Envoyer | Send |
| Poser une question | Ask a question |
| suggestions de l'assistant | What are Antema’s skills? / What did Antema do at WIPWork? / How can I contact Antema? |
| Réponses générées par IA, à vérifier auprès d’Antema. | AI-generated answers. Check with Antema. |

Remplacer le sélecteur par la version anglaise :

```html
<div class="lang" role="group" aria-label="Language">
  <a href="../" hreflang="fr" lang="fr" aria-label="Version française">FR</a>
  <span aria-current="true">EN</span>
</div>
```

Libellés du CV :
- dans la barre : `CV<span class="nav-cv-lang"> (French)</span>` ;
- en haut de page : `Download CV (French)`.

- [ ] **Étape 5 : relancer le test**

Attendu : aucune ligne `FAIL`.

- [ ] **Étape 6 : repli seulement si `barre sur une ligne` ou `pas de défilement horizontal` échoue**

Masquer `.nav-cv-lang` dans `css/style.css`, par `display: none` dans la media query de la largeur qui échoue. Relancer `t1-selecteur.js` et `t2-anglais.js` : aucune ligne `FAIL`. Sans ce repli, ignorer l'étape.

- [ ] **Étape 7 : mettre `CLAUDE.md` à jour**

1. Dans Overview, remplacer « All visible text is in French; keep it that way. » par : « French is the default language; `en/index.html` is the English copy. When the content of `index.html` changes, change `en/index.html` the same way. »
2. Dans Architecture, ajouter une puce **Languages** :
   - `en/` reuses the assets with `../` paths ;
   - le sélecteur `.lang` relie les deux pages ;
   - `main.js` picks its messages from `<html lang>`.

- [ ] **Étape 8 : commiter**

```bash
git add en/index.html CLAUDE.md css/style.css && git commit -m "Ajoute la version anglaise du portfolio"
```

---

### Task 3: messages du script selon la langue

**Fichiers :**
- Modifier : `js/main.js`
- Test : `$S/t3-messages.js`

**Interfaces :**
- Consomme : `<html lang>` et le lien `mailto:` des deux pages (tâche 2).
- Produit : `var MSG`, en haut de `js/main.js`. C'est un objet de chaînes, avec les clés du tableau ci-dessous.

| Clé | Français (texte actuel, à garder mot pour mot) | Anglais |
|---|---|---|
| `menuOpen` | Ouvrir le menu | Open the menu |
| `menuClose` | Fermer le menu | Close the menu |
| `formEmpty` | Remplissez les quatre champs pour envoyer le message. | Fill in all four fields to send the message. |
| `formBadEmail` | Cette adresse email n’est pas valide. | This email address isn’t valid. |
| `formNoService` | L’envoi ne marche pas pour le moment. Écrivez à EMAIL. | Sending isn’t working right now. Write to EMAIL. |
| `formSending` | Envoi… | Sending… |
| `formSent` | Message envoyé. Vous recevrez une copie par email. | Message sent. You’ll get a copy by email. |
| `formFailed` | Le message n’est pas parti. Réessayez ou écrivez à EMAIL. | The message wasn’t sent. Try again or write to EMAIL. |
| `formSend` | Envoyer | Send |
| `botDown` | L’assistant ne répond pas pour le moment. | The assistant isn’t answering right now. |
| `botBusy` | (non utilisé en français) | Too many questions at once. Try again in a few minutes. |
| `botWrite` | ` Vous pouvez écrire à EMAIL.` | ` You can write to EMAIL.` |

`EMAIL` est le `textContent` du premier `a[href^="mailto:"]` de la page. Il ne doit plus être écrit en dur dans le script.

- [ ] **Étape 1 : écrire le test `$S/t3-messages.js`**

```js
module.exports=async h=>{const {ev,sleep}=h;
 const T={fr:{empty:'Remplissez les quatre champs pour envoyer le message.',bad:'Cette adresse email n’est pas valide.',sending:'Envoi…',
   sent:'Message envoyé. Vous recevrez une copie par email.',failed:'Le message n’est pas parti. Réessayez ou écrivez à EMAIL.',send:'Envoyer',
   open:'Ouvrir le menu',close:'Fermer le menu',busy:'Trop de questions d’un coup. Vous pouvez écrire à EMAIL.',
   down:'L’assistant ne répond pas pour le moment. Vous pouvez écrire à EMAIL.'},
  en:{empty:'Fill in all four fields to send the message.',bad:'This email address isn’t valid.',sending:'Sending…',
   sent:'Message sent. You’ll get a copy by email.',failed:'The message wasn’t sent. Try again or write to EMAIL.',send:'Send',
   open:'Open the menu',close:'Close the menu',busy:'Too many questions at once. Try again in a few minutes. You can write to EMAIL.',
   down:'The assistant isn’t answering right now. You can write to EMAIL.'}};
 for (const lang of ['fr','en']) { await h.size(1440,900); await h.go(lang==='fr'?h.base:h.base+'en/');
  const email=await ev(`document.querySelector('a[href^="mailto:"]').textContent`); const t={};
  for (const k in T[lang]) t[k]=T[lang][k].replace('EMAIL',email);
  const status=`document.getElementById('formStatus').textContent`;
  const fill=(v)=>ev(`(()=>{const f=document.getElementById('contactForm').elements;f.from_name.value='Test';f.reply_to.value='${v}';f.subject.value='S';f.message.value='M';document.getElementById('contactForm').requestSubmit()})()`);
  await ev(`document.getElementById('contactForm').requestSubmit()`); a(lang+' champs vides', await ev(status)===t.empty);
  await fill('pas-une-adresse'); a(lang+' email invalide', await ev(status)===t.bad);
  await ev(`window.emailjs={init(){},sendForm:()=>new Promise(r=>setTimeout(r,300))}`); await fill('a@b.co');
  a(lang+' envoi en cours', await ev(`document.querySelector('#contactForm button[type=submit]').textContent`)===t.sending);
  await sleep(900); a(lang+' envoyé', await ev(status)===t.sent);
  a(lang+' bouton rétabli', await ev(`document.querySelector('#contactForm button[type=submit]').textContent`)===t.send);
  await ev(`window.emailjs={init(){},sendForm:()=>Promise.reject(new Error('x'))}`); await fill('a@b.co'); await sleep(300);
  a(lang+' échec', await ev(status)===t.failed);
  await ev(`document.querySelector('.burger').click()`); a(lang+' menu ouvert', await ev(`document.querySelector('.burger').getAttribute('aria-label')`)===t.close);
  await ev(`document.querySelector('.burger').click()`); a(lang+' menu fermé', await ev(`document.querySelector('.burger').getAttribute('aria-label')`)===t.open);
  const bot=async(stub)=>{await ev(`window.fetch=${stub}`);await ev(`(()=>{document.querySelector('.assistant-toggle').click();const i=document.querySelector('#assistant-input');i.value='Q';document.querySelector('.assistant-form').requestSubmit()})()`);await sleep(400);return ev(`[...document.querySelectorAll('.assistant-log .msg')].pop().textContent`)};
  a(lang+' assistant 429', await bot(`async()=>new Response(JSON.stringify({error:'Trop de questions d’un coup.'}),{status:429})`)===t.busy);
  a(lang+' assistant page HTML 504', await bot(`async()=>new Response('<html>timeout</html>',{status:504})`)===t.down);
  a(lang+' assistant hors ligne', await bot(`async()=>{throw new TypeError('Failed to fetch')}`)===t.down);
 }
};
```

- [ ] **Étape 2 : lancer le test, il doit échouer**

Attendu :
- `FAIL en champs vides` et toutes les autres lignes anglaises ;
- `FAIL fr assistant page HTML 504` : aujourd'hui, l'erreur d'analyse JSON s'affiche.

- [ ] **Étape 3 : implémenter `MSG` et l'utiliser dans `js/main.js`**

Réécrire le fichier en entier, avec le reste du code inchangé.

`MSG` :
- placé en haut du fichier, en `var MSG = (function () { … })();` ;
- choisit l'anglais si `document.documentElement.lang === "en"`, sinon le français ;
- construit les chaînes du tableau avec `EMAIL`.

Remplacer chaque chaîne en dur des deux blocs par sa clé `MSG`.

Message d'erreur de l'assistant, toujours suivi de `MSG.botWrite` :
- en français, afficher le champ `error` de la réponse JSON du serveur s'il existe ;
- en anglais, afficher `MSG.botBusy` si le statut est 429 ;
- dans tous les autres cas, afficher `MSG.botDown`, notamment pour un corps qui n'est pas du JSON ou une erreur réseau.

- [ ] **Étape 4 : relancer les trois scénarios**

Lancer `t1-selecteur.js`, `t2-anglais.js` et `t3-messages.js`. Attendu : aucune ligne `FAIL`.

- [ ] **Étape 5 : commiter**

```bash
git add js/main.js && git commit -m "Messages du formulaire et de l'assistant en français ou en anglais"
```

- [ ] **Étape 6 : s'arrêter avant le push**

Demander à Antema s'il faut pousser. Après le push, vérifier en ligne que `https://antema102.github.io/portfolio/en` redirige vers `/en/` et que la page s'affiche.
