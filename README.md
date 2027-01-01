<p align="center">
<img src="./docs/img/minimal-icons.png"/>
</p>

Les icônes dessinées pour [Minimal Roleplay](https://minimalroleplay.com), au format de l'app 1.0. Elles se parcourent et se copient sur [icons.minimalroleplay.com](https://icons.minimalroleplay.com).

## Contenu

- `docs/icons/app/` : les icônes utilisées dans l'app, copiées depuis `client/app/assets/icons`. Ne pas les modifier ici, la prochaine copie les écraserait.
- `docs/icons/elements/` : huit orbes élémentaires pour la magie (feu, glace, foudre, eau, air, terre, lumière, ténèbres). L'app ne les utilise pas encore.
- Dix familles pour le jeu de rôle, tous genres confondus. L'app ne les utilise pas encore :
  - `docs/icons/dice/` : les dés, et les résultats d'un jet sur un même d20 : son contour ou son coin change.
  - `docs/icons/conditions/` : les états, sur un même visage : son contour, ses yeux ou sa bouche changent. Seule la chute montre quelqu'un en entier.
  - `docs/icons/skills/` : les compétences.
  - `docs/icons/classes/` : les classes, une même tête reconnue à ce qu'elle porte.
  - `docs/icons/magic/` : les sorts, qui sortent d'un même cercle tracé au sol.
  - `docs/icons/weapons/` : les armes et les armures.
  - `docs/icons/items/` : les objets.
  - `docs/icons/creatures/` : les créatures.
  - `docs/icons/places/` : les lieux, un même toit pour les maisons, une même arche pour les lieux sombres.
  - `docs/icons/vehicles/` : les véhicules.
- `docs/icons/reserve/` : les dessins d'avant la 1.0, convertis au même format. L'app ne les utilise pas aujourd'hui.
- `docs/mrp.json` : toutes les icônes dans un seul fichier, au format Iconify, préfixe `mrp`. Il est généré.
- `docs/` : le site, servi tel quel par GitHub Pages.

Les autres icônes de l'app viennent de [Lucide](https://lucide.dev). Les logos d'autres marques (Apple, Discord, Google, Kickstarter, Revolut) restent dans l'app et ne sont pas repris ici.

## Mettre à jour

Copier les icônes de l'app, puis régénérer `mrp.json` (Node 22, rien à installer) :

```bash
node scripts/icons.mjs --sync ../minimalroleplay-ascension origin/1.0.8
```

Après avoir ajouté ou modifié un autre fichier, régénérer seulement :

```bash
node scripts/icons.mjs
```

## Format d'une icône

- Un `viewBox` qui commence à `0 0`, en 24 × 24 pour un nouveau dessin.
- `currentColor` pour chaque trait ou remplissage, pour prendre la couleur du bouton.
- Un trait de 2 dans le fichier : l'app le ramène à 1,5 à l'affichage, comme pour Lucide.
- Aucun rectangle de fond, `clipPath` ni `defs`.
- Pour un nouveau dessin, les [règles de Lucide](https://lucide.dev/contribute/icons/design-principles) : 1 px de marge, 2 px d'espace entre deux formes, bouts et angles arrondis, un poids proche du cercle et du carré de Lucide. Le skill `draw-icon` (`.claude/skills/`) les donne à Claude, avec un outil qui mesure et montre les icônes : `node .claude/skills/draw-icon/scripts/check.mjs docs/icons/elements --out planche.png`.

Un orbe est un anneau de 10 px de rayon que son élément traverse ou brise. L'étoile de `orb-light` est celle de Lucide, et la flamme de `orb-fire` part de la sienne (licence ISC).

Les familles du jeu de rôle reprennent aussi des formes de Lucide, telles quelles ou adaptées : `beer`, `book`, `box`, `car`, `circle-dashed`, `cloud-lightning`, `cone`, `diamond`, `dices`, `eighth-note`, `eye`, `file`, `flame`, `flask-conical`, `flask-round`, `ghost`, `hand`, `heart`, `hourglass`, `house`, `lock`, `lock-keyhole-open`, `message-square`, `moon`, `mountain`, `percent`, `rotate-cw`, `shell`, `shield`, `skull`, `sprout`, `square-terminal`, `sun-snow`, `tornado`, `tree-palm` et `virus`. Les petits signes ajoutés (coche, plus, flèche) suivent la place de `image-plus`.

Pour utiliser une de ces icônes dans l'app, copier son fichier dans `client/app/assets/icons` : `potion-mana.svg` devient `<Icon name="mrp:potion-mana" />`.
