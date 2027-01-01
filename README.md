<p align="center">
<img src="./docs/img/minimal-icons.png"/>
</p>

Les icônes dessinées pour [Minimal Roleplay](https://minimalroleplay.com), au format de l'app 1.0. Elles se parcourent et se copient sur [icons.minimalroleplay.com](https://icons.minimalroleplay.com).

## Contenu

- `docs/icons/app/` : les icônes utilisées dans l'app, copiées depuis `client/app/assets/icons`. Ne pas les modifier ici, la prochaine copie les écraserait.
- `docs/icons/elements/` : des orbes pour la magie (feu, glace, foudre, eau, air, terre, lumière, ténèbres, nature, poison, son, temps, esprit, vie). L'app ne les utilise pas encore.
- Des familles pour le jeu de rôle, tous genres confondus. L'app ne les utilise pas encore :
  - `docs/icons/dice/` : les dés, et les résultats d'un jet sur un même d20 : son contour ou son coin change.
  - `docs/icons/races/` : les races, une tête posée sur les mêmes épaules : ses oreilles, ses cornes ou sa bouche changent.
  - `docs/icons/classes/` : les classes, une même tête reconnue à ce qu'elle porte.
  - `docs/icons/roles/` : les rôles et les métiers, un personnage et le signe de ce qu'il fait.
  - `docs/icons/skills/` : les compétences : un geste, un objet, un personnage en action, ou ce qui occupe une tête de profil.
  - `docs/icons/stats/` : les valeurs d'une fiche, avec la flèche qui les fait monter ou descendre, et le trophée des succès.
  - `docs/icons/conditions/` : les états, sur un même visage : son contour, ses yeux ou sa bouche changent. Seule la chute montre quelqu'un en entier.
  - `docs/icons/magic/` : les sorts, qui sortent d'un même cercle tracé au sol ou d'une paume tendue.
  - `docs/icons/weapons/` : les armes et les armures, et une même épée avec le signe de son enchantement.
  - `docs/icons/equipment/` : ce que le personnage porte, un même bouclier avec le signe de ce à quoi il résiste, et un même sac à dos pour l'inventaire.
  - `docs/icons/items/` : les objets, et une même fiole avec le signe de la potion.
  - `docs/icons/library/` : les livres et les parchemins, avec le signe de ce qu'ils contiennent.
  - `docs/icons/tabletop/` : la table de jeu : les cartes avec le signe tiré, le pion, les phases de la lune.
  - `docs/icons/music/` : les ambiances musicales : une même note, et le signe de la scène.
  - `docs/icons/materials/` : les ressources qu'on ramasse, qu'on fond ou qu'on échange.
  - `docs/icons/creatures/` : les créatures, les animaux debout de profil, et les œufs avec le signe de ce qui va en sortir.
  - `docs/icons/places/` : les lieux : une même maison avec l'enseigne du métier, une même arche pour les lieux sombres.
  - `docs/icons/scenery/` : le décor qu'on pose sur le plan d'un donjon, d'une rue ou d'un manoir.
  - `docs/icons/hazards/` : les dangers et les pièges : un même panneau, et le signe de ce qui fait mal.
  - `docs/icons/vehicles/` : les véhicules.
  - `docs/icons/factions/` : les blasons des factions, un même bouclier et son emblème.
  - `docs/icons/terrain/` : les cases d'une carte à hexagones.
  - `docs/icons/pins/` : les repères d'une carte, avec le signe de ce qui s'y trouve.
- `docs/icons/reserve/` : les dessins d'avant la 1.0, convertis au même format. L'app ne les utilise pas aujourd'hui.
- `tags/` : ce qui fait retrouver une icône sur le site. `tags/icons.txt` donne à chacune son nom français, ses genres et ses idées, `tags/ideas.txt` donne à chaque idée ses autres mots, en français et en anglais.
- `docs/mrp.json` : toutes les icônes dans un seul fichier, au format Iconify, préfixe `mrp`. Il est généré.
- `docs/tags.json` : le nom français, les genres et les tags de chaque icône. Il est généré aussi.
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

Une icône sans tags arrête le script, qui donne son nom : voir ci-dessous.

## Retrouver une icône

Sur le site, une icône se cherche par son nom anglais, son nom français ou un de ses tags, dans les deux langues. Les majuscules, les accents oubliés, le pluriel et une petite faute ne gênent pas. Elle se filtre par catégorie (son dossier) et par genre : médiéval-fantastique, horreur, science-fiction, pirates, western, enquête, post-apocalyptique, steampunk, cyberpunk, super-héros.

Chaque icône a sa ligne dans `tags/icons.txt` : son nom, son nom français, ses genres (`tous` si elle va partout), ses idées, et les mots qui ne valent que pour elle.

```
bread-slice | Pain | tous | objet, nourriture | tartine, tranche, toast, boulanger, boulangerie, baker, bakery
```

Une idée apporte tous ses mots d'un coup : `nourriture` fait aussi répondre l'icône à « manger », « repas » ou « food ». Ces mots se trouvent dans `tags/ideas.txt`. Un mot qui manque s'y ajoute une fois, et toutes les icônes de cette idée y répondent.

## Format d'une icône

- Un `viewBox` qui commence à `0 0`, en 24 × 24 pour un nouveau dessin.
- `currentColor` pour chaque trait ou remplissage, pour prendre la couleur du bouton.
- Un trait de 2 dans le fichier : l'app le ramène à 1,5 à l'affichage, comme pour Lucide.
- Aucun rectangle de fond, `clipPath` ni `defs`.
- Pour un nouveau dessin, les [règles de Lucide](https://lucide.dev/contribute/icons/design-principles) : 1 px de marge, 2 px d'espace entre deux formes, bouts et angles arrondis, un poids proche du cercle et du carré de Lucide. Le skill `draw-icon` (`.claude/skills/`) les donne à Claude, avec un outil qui mesure et montre les icônes : `node .claude/skills/draw-icon/scripts/check.mjs docs/icons/elements --out planche.png`.

Un orbe est un anneau de 10 px de rayon que son élément traverse ou brise. L'étoile de `orb-light` est celle de Lucide, et la flamme de `orb-fire` part de la sienne (licence ISC).

Les familles du jeu de rôle reprennent aussi des formes de Lucide, telles quelles ou adaptées : `backpack`, `beer`, `bell`, `biceps-flexed`, `bone`, `book`, `box`, `car`, `circle-dashed`, `cloud`, `cloud-lightning`, `club`, `cone`, `crown`, `diamond`, `dices`, `droplet`, `egg`, `eighth-note`, `eye`, `file`, `flame`, `flask-conical`, `flask-round`, `ghost`, `hand`, `hand-platter`, `heart`, `hexagon`, `hourglass`, `house`, `leaf`, `lock`, `lock-keyhole-open`, `map-pin`, `map-pin-house`, `message-square`, `moon`, `mountain`, `paw-print`, `percent`, `playing-card`, `rotate-cw`, `scroll`, `shell`, `shield`, `shield-cog-corner`, `shirt`, `skull`, `spade`, `sparkle`, `sprout`, `square-terminal`, `star`, `sun-snow`, `sword`, `tent`, `tornado`, `tree-palm`, `trophy`, `user-round`, `user-round-plus`, `virus`, `wrench` et `zap`. Les petits signes ajoutés en bas à droite suivent la place de `image-plus` et de `map-pin-house`.

Pour utiliser une de ces icônes dans l'app, copier son fichier dans `client/app/assets/icons` : `potion-mana.svg` devient `<Icon name="mrp:potion-mana" />`.
