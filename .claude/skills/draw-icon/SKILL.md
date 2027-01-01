---
name: draw-icon
description: Draw a new icon for Minimal Icons and Minimal Roleplay by Lucide's design rules, from the idea to the SVG in this repository. Use it whenever someone asks to draw, create, redo or correct an icon (« dessine une icône », « des icônes de jeu de rôle », « il me faut un picto pour… »), to add one to a family such as the elemental orbs, or to check an SVG against Lucide's rules, even when they do not name Lucide. Covers what Lucide already has, the rules, sketching in numbers, a script that measures and draws the candidates, shapes to avoid, names, and adding the icon to the site. Not for copying an app's export as it is.
---

# Draw an icon

The icons sit beside Lucide's in the app, so they must look like the same hand drew them. The drawing is
what gets judged, not the code. Talk to the team in French, in plain words.

## 1. Decide what to draw

Look at what Lucide has first: `https://lucide.dev/api/tags` gives every icon with its tags. When a Lucide icon already says it,
say so. A copy of it with one line changed is worth less than the original. Draw when Lucide has no word for the thing, or when a
family of ours says something more.

Then look at `docs/icons/`: a new icon joins an existing family when there is one.

**The orbs** (`docs/icons/elements/`): a ring of radius 10 centred on 12,12 that the element crosses, breaks or becomes. Where the
ring is whole, what is inside stays within a radius of 6. A series shares one idea like this one, found before drawing its icons.

## 2. The rules

From https://lucide.dev/contribute/icons/design-principles (read it when a case is not covered here). The team wants it followed to
the letter: every rule kept, or the reason said when the icon is shown.

- 24 × 24, strokes of 2, centred, round caps and joins. Ink at least 1 px from the edge: paths stay between 2 and 22.
- At least 2 px of visible space between separate shapes, so 4 between their paths. Inside a shape too, where possible: a 2 px circle
  should fit.
- A shape that passes behind another stops 2 px before it, once its corner has started to turn. Never an abrupt cut.
- Right angles rounded by 2, by 1 on shapes under 8 px, by about 2.41 between two diagonals. Acute tips a little. Corners where
  several lines meet stay sharp.
- The weight of Lucide's `circle` and `square`, few details, visually centred.
- Arcs and quadratic curves before cubic ones. Points on whole pixels when the shape allows it.
- A circle of radius 1 is filled (`fill="currentColor"`), as in Lucide's `skull`: at the app's stroke an empty one shows a hole.
- A shape that Lucide already has (star, flame, bolt) is reused as it is, not redrawn from memory: same path, same place, same
  direction, changed only where the idea needs it. A small sign added to an icon (plus, check, arrow, lock) goes where Lucide puts it,
  at its size: see `image-plus`. Keep the README's credit up to date.
- Name in American English, kebab-case, for what is seen: `<family>-<variant>`, never a number to tell two versions apart.

When two of these conflict, being recognized at 16 px wins. The app draws every stroke at 1.5: never count on two weights.

## 3. Sketch, measure, look, again

The first idea is rarely the good one. Sketch four to eight different ideas per icon, not eight settings of one idea. Write them in
a file outside the repository, with the helpers for exact arcs, turns and rounded corners:

```js
import { arc, point, rounded, turn } from '<this skill>/scripts/shapes.mjs';
export default {
  'ring and bolt': ['M15 2L8 12h8L9 22', arc(10, 130, 258), arc(10, -50, 78)],
  'dot in ring': [arc(10, 0, 300), '<circle cx="12" cy="12" r="3"/>'],
};
```

```bash
node <this skill>/scripts/check.mjs sketches.mjs lucide:flame,circle --out sheet.png
```

It takes sketches, SVG files, folders and Lucide's icons together. `to fix` names what breaks a rule, with the place of each sharp
corner and of each closed space that is too small. `weight` is the inked area:
Lucide's go from about 105 to 215. `tight` is the space a 2 px circle cannot reach: compare it with a Lucide icon of the same kind,
since every tip has some.

Then open the picture, because numbers do not say whether it looks like anything. For each candidate:

- At 16 px, what would someone who was not told see? If the answer is something else, change the idea, not the coordinates.
- Blurred, is it as grey as the circle and the square beside it, without a dark spot?
- Next to the rest of its family and to Lucide's icons, does it stand out?

For a series, try the shared idea on five or six of its icons before drawing the others, side by side at 16 px. Spells coming out of an
open book all looked like the book. A d20 made small to leave room for something else lost its facets: keep the shared shape at full
size, and let its outline change. The faces of `conditions` burn, melt or freeze by their outline. The houses of `places` keep one
roof, and what stands under it says the trade.

Long guns lie flat, their barrel a single stroke. Blades are drawn upright, then turned by 45° to lie on the diagonal of Lucide's
`sword`. Short strokes around a disc make a gear, a sun or a virus: a spiked ball is a star. A ring in a rounded box makes a webcam,
whatever the helmet.

Then have the series read blind: a sub-agent gets one sheet, the icons at 16 and 24 px in a shuffled order among two or three of
Lucide's, without a name or a word of context, and gives for each its first guess, how sure it is, and any other reading. Lucide's
own objects get 50 to 95 % there. At 16 px the first guess must name the subject, or a thing of the same kind. Under 60 %, ask a second
reader: one icon in five failed then. A miss calls for another idea; after two misses the subject is dropped and noted. Drawing the whole
instead of a part, or turning it, often saves it: a T. rex went from 35 to 80 % once its head got a body, and a walking robot seen from
the front was a stool, from the side a robot.

## 4. What a drawing can say by accident

Look for a second reading before showing anything, above all with symmetrical shapes. Already met and dropped here:

- two bolts side by side, or bent arms turning around a centre: hate symbols;
- a triangle or an A in a circle: anarchy, or a famous film;
- a pointed slit between two arcs: a sexual reading;
- a circle on an upward crescent: a person. Facets meeting in a Y: a die or a box. A bat in a circle: a superhero;
- a pointed hood with a slit, a pointed head with two dots for eyes, real runes, a disc on a hanging banner, crossed hammers, a
  straight raised arm: extremist signs;
- a hooked or long nose, a brimmed hat over a long beard or a lock of hair beside the face, an ape: racist caricature. A face under a
  pointed roof too, and two signs are enough to make one;
- a shaft between two rounds, a domed tip, a ring in the middle of a dome, a rounded rod with short strokes around it, an oval split
  or nested in another, an oval with a tail, two rounds under a point: a sexual reading, by far the most frequent one;
- a cross above a ring, a star in an open crescent, a dome with a dot, a stick or a flag on top: a religion;
- a post and its beam, a person behind bars: an execution, a prisoner;
- stacked rounded layers: a burger, or worse. Two dots above a line: a face, wherever they are.

An uneven drawing breaks a false face or a false body: the floating island of `places` was a spinning top until its two sides differed.

No logo or emblem of a brand, a game or a film.

## 5. Add it

1. One file per icon in the family's folder, `docs/icons/<family>/<name>.svg`, in the format of its neighbours. Never in
   `docs/icons/app/`, which is copied from the app. A new family is one more entry in `GROUPS` (`scripts/icons.mjs`), one more
   `<section>` in `docs/index.html` and one line in the README.
2. Its line in `tags/icons.txt`, without which the script stops: French name, genres, ideas, and the words that hold for this icon
   alone. Take the ideas from `tags/ideas.txt`, and add one there only when several icons share it. Tag what a person who needs the
   icon would type, not each shape in it, and name no published game or film.
3. `check.mjs` on the files themselves: they are not the sketches any more.
4. `node scripts/icons.mjs`, then open the site (`python3 -m http.server -d docs`), look at the section, and search for the icon with
   two or three words, in French and in English.
5. Work on a branch. **Pushing `main` puts the site online**: only after the person's yes.

Show the icons on one picture: large with their names, at 16, 20, 24 and 32 px with a stroke of 1.5, and mixed with Lucide's. Say
which ones you are least sure of. A remark that would hold for the next icons goes into this skill, in the same commit.
