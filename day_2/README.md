# Trim the Tree

An interactive 3D Christmas tree for Jingle Code 2.0, day 2. Decorate a tree in a snowy clearing, then share it with a link.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## What you can do

- **Tree:** choose from five trees (fir, spruce, alpine, bushy, paper), any needle colour, the size, and snow on the branches. Four ready-made looks decorate the whole tree for you.
- **Decorate:** hang ornaments, teardrops, bells, stars, bows, candy canes, snowflakes and gingerbread men in any colour by clicking the tree. Drag one to move it, or click it to recolour it or take it off. Add a ribbon, bead or tinsel garland and a topper.
- **Lights:** switch them on and off, pick the bulbs, and set the pattern (steady, twinkle, chase, breathe), speed and brightness.
- **Scene:** choose an aurora, dusk or morning sky, set the snowfall, write on the sign, dress the snowman and add presents.
- **Play:** shake the tree, call Santa, open the presents, click the snowman and reindeer, play carols, save a photo, or copy a link to your tree.

Your tree is saved in the browser.

### Keyboard

| Key | Action |
| --- | --- |
| Arrow keys | Move the selected decoration |
| Delete | Take it off |
| Esc | Deselect |
| Ctrl+Z / Ctrl+Shift+Z | Undo / redo |

## How it is built

Next.js, React Three Fiber, three.js and Tailwind CSS.

All 22 models in `public/models` are original. `scripts/build-models.mjs` generates them as `.glb` files; run `npm run models` after changing it. The carols are traditional tunes played with the Web Audio API.

The code is in `features/tree`, split into `components`, `constant`, `helpers`, `hooks`, `provider` and `types`.
