# Version anglaise du portfolio

## Intention

Proposer le portfolio en anglais aux visiteurs qui ne lisent pas le français, avec un lien anglais qu'Antema peut envoyer tel quel. Le français reste la langue par défaut.

## Objectifs

- `en/index.html` : traduction complète de la page, y compris le `<title>`, la meta description, les balises `og:`, les `alt` des captures et les `aria-label`.
- Un sélecteur `FR | EN` dans la barre de menu, visible à toutes les tailles d'écran (sur mobile, à côté du bouton du menu). La langue affichée est marquée `aria-current`. Le lien mène en haut de l'autre page.
- Des liens `hreflang` entre les deux pages (`x-default` vers le français) et `lang="en"` sur la page anglaise.
- Sur la page anglaise, les messages de `js/main.js` (formulaire, assistant) sont en anglais. Le script choisit d'après `document.documentElement.lang`.
- L'assistant de la page anglaise a son bouton, son accueil, ses suggestions, sa note et ses erreurs en anglais. Gemini répond déjà dans la langue de la question.

## Non-objectifs

- Pas de détection de la langue du navigateur ni de redirection : on arrive toujours en français, sauf avec le lien `/en/`.
- Pas de changement de `api/chat.js` ni de Vercel : la page anglaise a la même origine (`antema102.github.io`), déjà autorisée.
- Pas de nouveau contenu : l'anglais dit exactement ce que dit le français, sans compétence ni projet en plus.

## À éviter

Que les deux pages divergent, par exemple une information corrigée sur une seule des deux.

## Contraintes

Pas d'étape de build. Le site est publié sur GitHub Pages depuis `main`. La page anglaise réutilise `css/style.css`, `js/main.js`, `img/`, `fonts/` et `cv/` avec des chemins `../`.

## Approches

1. **Page anglaise séparée `/en/`, choisie.** On peut envoyer le lien anglais, et Google comme les aperçus de lien (LinkedIn, WhatsApp) voient l'anglais. En contrepartie, une modification de mise en page se fait dans les deux fichiers HTML.
2. **Traduction sur place par le script, écartée.** Une seule page HTML, mais Google et les aperçus de lien ne voient que le français, même avec un lien `?lang=en`.

Générer les deux pages depuis un modèle demanderait une étape de build, que le projet n'a pas.

## Choix faits sans demande explicite

- **CV :** la page anglaise pointe vers le CV français, avec la mention « French » (« CV (French) », « Download CV (French) »), jusqu'à ce qu'un PDF anglais existe.
- **EmailJS :** les mêmes modèles sont utilisés. La copie envoyée à un visiteur anglophone reste donc en français ; un modèle anglais pourra être branché plus tard.
- **Ancres :** les identifiants de section (`#travaux`, `#parcours`…) restent les mêmes dans les deux pages, pour que le CSS et le script s'appliquent sans changement.
- **Bandeau défilant :** ce sont des noms propres, ils ne sont pas traduits.
- **`CLAUDE.md` :** la règle « tout le texte en français » devient « le français par défaut ; `en/index.html` se met à jour en même temps que `index.html` ».

## Laissé à la réalisation

La formulation anglaise exacte : un anglais simple et professionnel, fidèle au français, à faire relire par Antema.

## Vérification

- Les deux pages s'affichent sans fichier manquant, sur ordinateur et sur mobile.
- Le sélecteur fonctionne dans les deux sens.
- Il ne reste aucun texte français visible sur la page anglaise.
- Les messages du formulaire et de l'assistant sont en anglais, testés avec EmailJS et `fetch` simulés.
