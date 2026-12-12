# @sailfish/render

The WebGL renderer used by Sailfish Studio: it draws sprites, pen lines,
bubbles and SVG skins onto a canvas, and implements touching and picking
queries.

The package ships TypeScript source directly and is consumed by the other
Sailfish Studio packages through its `src/index.ts` entry point.

## Install

```bash
bun install
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run typecheck` | Type-check with `tsc --noEmit` (strict) |
| `bun run test` | Run the Vitest suite |
| `bun run test:watch` | Run Vitest in watch mode |

## Usage

```ts
import RenderWebGL from '@sailfish/render';

const canvas = document.createElement('canvas');
const renderer = new RenderWebGL(canvas);
const drawableID = renderer.createDrawable('background');
renderer.updateDrawableProperties(drawableID, {skinId: renderer.createSVGSkin(svg) ?? undefined});
renderer.draw();
```

The renderer needs a real WebGL context, so unit tests cover the pure
geometry/color paths; the browser-level integration harness that used to live
in `test/integration` (Playwright + real WebGL) has been removed with the old
toolchain.

## Modernization notes

- Rendering dependency upgraded from `twgl.js` 4 to 7.
- `linebreak` and `grapheme-breaker` were replaced by the built-in
  `Intl.Segmenter` (word and grapheme granularity) in
  `src/util/text-wrapper.ts`.
- `jsdoc`/`docdash` and their generated `docs/`/`dist/` output were removed.
- A handful of legacy modules still ship as JavaScript (see the module
  headers); they are consumed through `allowJs` while the WebGL-heavy files
  are migrated.

## License

MPL-2.0. See [LICENSE](LICENSE) and [TRADEMARK](TRADEMARK).
