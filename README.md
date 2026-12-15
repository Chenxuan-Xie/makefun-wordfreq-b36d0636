# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Chenxuan-Xie/makefun-wordfreq-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Chenxuan-Xie/makefun-wordfreq-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the make.fun competition
`u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636`.

`main.ts` (plain JavaScript, run by Node.js 22 as `node main.ts`, standard
library only) reads the one `/input/<id>.in` file — lowercase ASCII words
`a`–`z` separated by whitespace — and writes the ten most frequent words to
`/output/<id>.out`, one per line as `<word> <count>`, ordered by count
descending, then word ascending in byte order. With fewer than ten
distinct words all of them are written; ties at the tenth place keep the
words that come first in byte order.

## How it works

One pass over the raw bytes of the file:

- Words of up to 16 letters are counted in a custom open-addressing hash
  table over the buffer itself (start offset, length, count and hash in
  parallel `Int32Array`s, sized to the input and grown past 70% load).
  A hash hit is always confirmed by comparing the actual bytes, so hash
  collisions can never merge two different words — and words like
  `constructor` are just bytes, with no prototype to collide with.
- Longer words (the tests hold words of up to 3,000 letters sharing long
  prefixes, where byte-by-byte comparison of every repeat is the
  expensive path) are counted in a `Map` keyed by the word string,
  letting the engine's native string hashing do that work.
- The answer is a partial selection of the best ten entries, never a sort
  of every distinct word; candidates that cannot beat the current tenth
  entry are rejected on count alone, without decoding them to strings.

Optional argv overrides (`node main.ts <input> <output>`) exist only for
testing outside the grader; grading runs with no arguments.

## License

MIT — see [LICENSE](LICENSE).
