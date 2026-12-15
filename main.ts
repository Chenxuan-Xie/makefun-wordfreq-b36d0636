// Fastest Top-10 Word Frequency Sprint in Node (make.fun).
// Entry for u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.
// Reads /input/<id>.in, writes the ten most frequent lowercase ASCII
// words to /output/<id>.out as "<word> <count>" lines, count descending,
// then word ascending in byte order (ties at tenth keep the earlier word).
// One pass over the raw bytes: words up to 16 letters are counted in a
// custom open-addressing table over the buffer (hash hits always confirmed
// by comparing bytes, so collisions never merge words); longer words go
// through a string-keyed Map so native hashing handles long shared
// prefixes. The answer is a partial best-ten selection, never a full sort.
// Optional argv overrides exist only for testing outside the grader.
import fs from 'node:fs';

let inPath = process.argv[2];
let outPath = process.argv[3];
if (!inPath) {
  const name = fs.readdirSync('/input').find((f) => f.endsWith('.in'));
  inPath = '/input/' + name;
  outPath = '/output/' + name.slice(0, -3) + '.out';
}

const buf = fs.readFileSync(inPath);
const n = buf.length;

// Table sized to the file, capped to bound array zeroing; grows past 70%.
let cap = 1 << 14;
while (cap < n / 2 && cap < (1 << 20)) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let cnts = new Int32Array(cap);
let hashes = new Int32Array(cap);
let slots = []; // occupied slot indexes, so selection scans only entries
const longMap = new Map();

function grow() {
  const oldStarts = starts;
  const oldLens = lens;
  const oldCnts = cnts;
  const oldHashes = hashes;
  cap <<= 1;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  cnts = new Int32Array(cap);
  hashes = new Int32Array(cap);
  slots = [];
  for (let j = 0; j < oldStarts.length; j++) {
    const s = oldStarts[j];
    if (s < 0) continue;
    const h = oldHashes[j];
    let idx = (h ^ (h >>> 16)) & mask;
    while (starts[idx] >= 0) idx = (idx + 1) & mask;
    starts[idx] = s;
    lens[idx] = oldLens[j];
    cnts[idx] = oldCnts[j];
    hashes[idx] = h;
    slots.push(idx);
  }
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) {
    i++;
    continue;
  }
  const start = i;
  let h = 0;
  while (i < n) {
    c = buf[i];
    if (c < 97 || c > 122) break;
    h = ((h << 5) - h + c) | 0; // multiplier-31 rolling hash
    i++;
  }
  const len = i - start;
  if (len > 16) {
    const word = buf.toString('latin1', start, i);
    longMap.set(word, (longMap.get(word) | 0) + 1);
    continue;
  }
  h = (h ^ Math.imul(len, 0x9e3779b1)) | 0;
  let idx = (h ^ (h >>> 16)) & mask;
  for (;;) {
    const s = starts[idx];
    if (s < 0) {
      starts[idx] = start;
      lens[idx] = len;
      cnts[idx] = 1;
      hashes[idx] = h;
      slots.push(idx);
      if (slots.length > cap * 0.7) grow();
      break;
    }
    if (hashes[idx] === h && lens[idx] === len) {
      let same = true;
      for (let j = 0; j < len; j++) {
        if (buf[s + j] !== buf[start + j]) {
          same = false;
          break;
        }
      }
      if (same) {
        cnts[idx]++;
        break;
      }
    }
    idx = (idx + 1) & mask;
  }
}

// Partial selection of the best ten [word, count] pairs; candidates that
// cannot beat tenth place are rejected on count alone, never decoded.
const top = [];
function consider(word, cnt) {
  if (top.length === 10) {
    const last = top[9];
    if (cnt < last[1] || (cnt === last[1] && word > last[0])) return;
  }
  let pos = top.length;
  while (pos > 0) {
    const e = top[pos - 1];
    if (e[1] > cnt || (e[1] === cnt && e[0] < word)) break;
    pos--;
  }
  top.splice(pos, 0, [word, cnt]);
  if (top.length > 10) top.length = 10;
}

for (let j = 0; j < slots.length; j++) {
  const idx = slots[j];
  const cnt = cnts[idx];
  if (top.length === 10 && cnt < top[9][1]) continue;
  consider(buf.toString('latin1', starts[idx], starts[idx] + lens[idx]), cnt);
}
for (const [word, cnt] of longMap) consider(word, cnt);

let out = '';
for (let j = 0; j < top.length; j++) out += top[j][0] + ' ' + top[j][1] + '\n';
fs.writeFileSync(outPath, out);
