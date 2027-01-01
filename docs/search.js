// Finds icons by the words of their names, in English and in French, and by their tags.

// Words too common to tell anything. They are compared with their accents: « dé » is a die, « de » is not.
const SMALL = new Set('a à au aux avec d dans de des du en et for in l la le les of on ou par pour qu que qui s sa se ses sur the to un une with'.split(' '));

const plain = (word) => word.normalize('NFD').replace(/\p{M}/gu, '');
const singular = (word) => (word.length > 2 ? word.replace(/[sx]$/, '') : word);

/** « L’épée des Nains » → ['épée', 'nains'] */
function split(text) {
  const words = text.normalize('NFC').toLowerCase().replaceAll('œ', 'oe').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const telling = words.filter((word) => !SMALL.has(word));
  return telling.length ? telling : words;
}

/** « crocheter » and « crochetage »: most of the word is the same, from its start. */
function sameRoot(a, b) {
  let same = 0;
  while (same < a.length && a[same] === b[same]) same++;
  return same >= 5 && same >= 0.65 * Math.max(a.length, b.length);
}

/** One letter more, less or changed: « squellette ». Not in short words, where it makes another word: « corde », « corne ». */
function oneSlip(a, b) {
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  if (short.length < 7 || long.length - short.length > 1) return false;
  let start = 0;
  while (start < short.length && short[start] === long[start]) start++;
  return short.slice(short.length === long.length ? start + 1 : start) === long.slice(start + 1);
}

// From the surest to the loosest. A looser way only serves when no icon at all answers a surer one:
// « feu » must not bring every « feuille », but « feui » must.
const WAYS = [
  (word, icon) => icon.accented.has(singular(word)), // « ferme » is not « fermé »...
  (word, icon) => icon.plain.has(singular(plain(word))), // ... but « epee » is « épée »
  (word, icon) => icon.words.some((one) => one.startsWith(plain(word))) || (word.length > 4 && icon.name.includes(word)),
  (word, icon) => icon.words.some((one) => sameRoot(one, plain(word)) || oneSlip(one, plain(word))),
];

/** @param entries [{ name, label, tags }] */
export function createSearch(entries) {
  const icons = entries.map(({ name, label, tags }) => {
    const parts = tags.map(split);
    const words = [...new Set([...split(name), ...split(label), ...parts.filter((part) => part.length === 1).flat()])];
    return {
      name,
      words: words.map(plain),
      accented: new Set(words.map(singular)),
      plain: new Set(words.map((word) => singular(plain(word)))),
      // « arme à feu » is not about « feu »: the words of a tag only count together.
      phrases: parts.filter((part) => part.length > 1).map((part) => part.map((word) => singular(plain(word)))),
    };
  });

  /** The names of the icons that answer the most words of the query, and whether they answer all of them. */
  const find = (query) => {
    const words = [...new Set(split(query))];
    const asked = new Set(words.map((word) => singular(plain(word))));
    const ways = words.map((word) => WAYS.find((way) => icons.some((icon) => way(word, icon))));
    const scores = icons.map((icon) => {
      const said = new Set(icon.phrases.filter((phrase) => phrase.every((word) => asked.has(word))).flat());
      return words.filter((word, i) => said.has(singular(plain(word))) || ways[i]?.(word, icon)).length;
    });
    const best = Math.max(...scores);
    const found = icons.filter((_, i) => scores[i] === best && (best > 0 || !words.length));
    return { names: new Set(found.map((icon) => icon.name)), all: best === words.length };
  };

  return (query) => {
    // « jet de des » is about dice, typed without the accent. « tete de » is not: it will be « tete de mort ».
    const dice = query.replace(/(^|\s)des?$/i, '$1dé');
    const thrown = dice !== query && find(dice);
    return thrown?.all ? thrown : find(query);
  };
}
