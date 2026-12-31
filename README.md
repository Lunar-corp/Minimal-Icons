<p align="center">
<img src="./docs/img/minimal-icons.png"/>
</p>

Les icônes dessinées pour [Minimal Roleplay](https://minimalroleplay.com), au format de l'app 1.0. Elles se parcourent et se copient sur [icons.minimalroleplay.com](https://icons.minimalroleplay.com).

## Contenu

- `docs/icons/app/` : les icônes utilisées dans l'app, copiées depuis `client/app/assets/icons`. Ne pas les modifier ici, la prochaine copie les écraserait.
- `docs/icons/reserve/` : les dessins d'avant la 1.0, convertis au même format. L'app ne les utilise pas aujourd'hui.
- `docs/mrp.json` : toutes les icônes dans un seul fichier, au format Iconify, préfixe `mrp`. Il est généré.
- `docs/` : le site, servi tel quel par GitHub Pages.

Les autres icônes de l'app viennent de [Lucide](https://lucide.dev). Les logos d'autres marques (Apple, Discord, Google, Kickstarter, Revolut) restent dans l'app et ne sont pas repris ici.

## Mettre à jour

Copier les icônes de l'app, puis régénérer `mrp.json` (Node 22, rien à installer) :

```bash
node scripts/icons.mjs --sync ../minimalroleplay-ascension origin/1.0.8
```

Après avoir ajouté ou modifié un fichier de la réserve :

```bash
node scripts/icons.mjs
```

## Format d'une icône

- Un `viewBox` qui commence à `0 0`, en 24 × 24 pour un nouveau dessin.
- `currentColor` pour chaque trait ou remplissage, pour prendre la couleur du bouton.
- Un trait de 2 dans le fichier : l'app le ramène à 1,5 à l'affichage, comme pour Lucide.
- Aucun rectangle de fond, `clipPath` ni `defs`.

Pour utiliser une icône de la réserve dans l'app, copier son fichier dans `client/app/assets/icons` : `potion-mana.svg` devient `<Icon name="mrp:potion-mana" />`.
