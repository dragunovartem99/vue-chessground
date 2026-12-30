# @dragunovartem99/vue-chessground

Vue 3 component and composables for [Chessground](https://github.com/lichess-org/chessground) with built-in promotion picker, keyboard shortcuts, premoves, hint arrows, and pure config helpers.

- Zero chess-rule dependencies in the core: pass `dests` and `fen` from any engine (`chess.js`, `chessops`, server, or custom).
- Optional `@dragunovartem99/vue-chessground/chessops` subpath adapts a chessops `Position`.
- Rules stay in your app: Chessground emits move intents, your state owns the FEN.

## Install

```sh
npm install @dragunovartem99/vue-chessground @lichess-org/chessground
```

`vue` (`^3.5.0`) and `@lichess-org/chessground` (`^10.0.0`) are peer dependencies.

### Styles

Import the component styles once in your entry point, plus a board/piece theme:

```ts
import "@dragunovartem99/vue-chessground/style.css";
import "@dragunovartem99/vue-chessground/theme.css"; // base + brown + cburnett
```

Or compose individual Chessground stylesheets:

- `@dragunovartem99/vue-chessground/base.css`
- `@dragunovartem99/vue-chessground/brown.css`
- `@dragunovartem99/vue-chessground/cburnett.css`

CSS exports are listed in `sideEffects`, so bundlers keep them.

## `<ChessBoard>`

```vue
<script setup lang="ts">
import { ChessBoard, arrowShapes } from "@dragunovartem99/vue-chessground";
import type { BoardMove } from "@dragunovartem99/vue-chessground";

const props = defineProps<{ fen: string; dests: Map<string, string[]> }>();
const emit = defineEmits<{ move: [move: BoardMove] }>();

function onMove(move: BoardMove) {
    emit("move", move);
}
</script>

<template>
    <ChessBoard
        :fen="props.fen"
        :dests="props.dests"
        orientation="white"
        :playable="['white']"
        :last-move="{ from: 'e2', to: 'e4' }"
        :shapes="arrowShapes([{ from: 'g1', to: 'f3', brush: 'green' }])"
        @move="onMove"
    />
</template>
```

### Props

| Prop                | Type                                          | Default                    | Description                                                                            |
| ------------------- | --------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------- |
| `fen`               | `string`                                      | required                   | Position rendered by the board.                                                        |
| `dests`             | `ReadonlyMap<string, readonly string[]>`      | empty                      | Legal destinations per origin square.                                                  |
| `orientation`       | `"white" \| "black"`                          | `"white"`                  | Board perspective.                                                                     |
| `turnColor`         | `Color`                                       | side to move in `fen`      | Overrides side to move.                                                                |
| `check`             | `boolean`                                     | computed from FEN          | Check highlight.                                                                       |
| `lastMove`          | `[Key, Key]` or `{ from, to }`                | —                          | Highlighted last move.                                                                 |
| `playable`          | `Color[]`                                     | —                          | Side may move when `playable` includes the turn color. Omit to allow the side to move. |
| `movableColor`      | `Color`                                       | —                          | Explicit `movable.color` override (useful with premoves).                              |
| `interactive`       | `boolean`                                     | `true`                     | Enables dragging and selecting pieces.                                                 |
| `viewOnly`          | `boolean`                                     | `false`                    | Disables interaction and sets Chessground `viewOnly`.                                  |
| `premove`           | `boolean` or `{ enabled, castle, showDests }` | `false`                    | Premove behavior and visual hints.                                                     |
| `premoveMove`       | `{ from, to }` or `null`                      | —                          | Clears Chessground's local premove highlight when `null` or on FEN/reset change.       |
| `shapes`            | `DrawShape[]`                                 | `[]`                       | Auto-drawn arrows/shapes (`autoShapes`).                                               |
| `brushes`           | `DrawBrushes`                                 | `HINT_BRUSHES`             | Brushes for shapes and drawing.                                                        |
| `drawable`          | `boolean`                                     | `true`                     | Whether user right-click drawing is enabled.                                           |
| `autoCastle`        | `boolean`                                     | `true`                     | Standard Chessground castling handling.                                                |
| `coordinates`       | `boolean`                                     | `true`                     | Show rank/file coordinates.                                                            |
| `animationDuration` | `number`                                      | `150`                      | Piece move animation in ms.                                                            |
| `loading`           | `boolean`                                     | `false`                    | Shows a busy overlay (`aria-busy`) with a spinner.                                     |
| `resetKey`          | `string` or `number`                          | —                          | Changing value closes an open promotion picker and syncs premove state.                |
| `promotionLabel`    | `string`                                      | `"Choose promotion piece"` | Accessible label of the promotion dialog.                                              |
| `promotionLabels`   | `Partial<Record<PromotionRole, string>>`      | English names              | Localized button labels.                                                               |

### External promotion UI and highlights

- Set `promotionMode="manual"` to skip the built-in `<PromotionPicker>`: moves are emitted immediately as `{ from, to }` so your own promotion UI (for example, buttons in a side panel) can handle the role.
- Set `resyncOnMove` to push `api.set(config)` on the next tick after each emitted move. Combined with `promotionMode="manual"`, this immediately restores the unchanged `fen` on the board while your promotion UI decides.
- Pass `highlightCustom` (`Map<Key, string>`) to map square highlight classes (`highlight.custom`), `disableContextMenu` to suppress the browser context menu, and `check={false}` to hide check highlight. Set `coordinatesOnSquares` for labels inside corner squares.

### Events

- `move` → `{ from, to, promotion? }`, where `promotion` is `"queen"`, `"rook"`, `"bishop"`, or `"knight"`.
    - King drops on a rook (`e1h1`, `e1a1`, `e8h8`, `e8a8`) are normalized to standard UCI (`e1g1`, `e1c1`, `e8g8`, `e8c8`).
    - For pawn promotion moves, the picker opens first. Confirming emits `move` with `promotion`.
    - Cancelling with `Escape`, backdrop click, or outside state resets closes the picker and calls `api.set(config)` to restore the unchanged `fen` on the board (Chessground has already moved the pawn locally).
- `premove` → `{ from, to }` when a premove is set on the board.
- `premoveCancel` → when a premove is unset.

Promotion hotkeys are `Q`, `R`, `B`, `N` (also matched by key character) and `Escape`. Hotkey buttons display `kbd` hints that hide automatically on touch-only (`hover: none`) devices.

Custom picker styling is available via CSS variables `--vcg-picker-bg`, `--vcg-picker-border`, and `--vcg-accent`, with sensible fallbacks to common theme tokens (`--surface`, `--line`, `--accent`). Picker pieces use `<piece>` inside a `.cg-wrap` element so your Chessground piece stylesheet applies unchanged.

## `useChessground(element, config)`

For custom mount or lifecycle control (lazy intersection init, custom markup, manual shape updates):

```ts
import { useChessground } from "@dragunovartem99/vue-chessground";

const element = ref<HTMLElement>();
const api = useChessground(element, () => ({ fen: fen.value, orientation: "white" }));
// api is a ShallowRef<Api | undefined>; Chessground is destroyed on component unmount.
```

## Pure helpers

- `buildBoardConfig(options)` — builds a Chessground `Config` from plain structures and callbacks.
- `isPromotionMove({ fen, from, to })` — checks that a pawn of the side to move reaches the last rank.
- `normalizeCastlingMove({ from, to })` — maps king-to-rook squares to standard king targets.
- `turnFromFen(fen)` and `fenInCheck(fen)` — dependency-free FEN helpers.
- `promotionLetter(role)` — maps `"queen"` to `"q"` etc.
- `toChessgroundDests(map)` and `toLastMove(value)` — input normalizers.
- `arrowShapes(hints)` and `HINT_BRUSHES` — arrow helper and ready-made palette (`green`, `red`, `blue`, `yellow`, `new`, `review`, `learned`).

## `chessops` adapter

`chessops` is an optional peer dependency; importing the root package never loads it.

```ts
import { chessopsDests } from "@dragunovartem99/vue-chessground/chessops";

const dests = chessopsDests(position);
```
