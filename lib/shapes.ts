import type { DrawBrushes, DrawShape } from "@lichess-org/chessground/draw";
import type { Key } from "@lichess-org/chessground/types";

import type { ArrowHint } from "./types";

export const HINT_BRUSHES: DrawBrushes = {
	green: { key: "g", color: "#15781b", opacity: 1, lineWidth: 10 },
	red: { key: "r", color: "#882020", opacity: 1, lineWidth: 10 },
	blue: { key: "b", color: "#003088", opacity: 1, lineWidth: 10 },
	yellow: { key: "y", color: "#e68f00", opacity: 1, lineWidth: 10 },
	new: { key: "new", color: "#003088", opacity: 1, lineWidth: 10 },
	review: { key: "review", color: "#e68f00", opacity: 1, lineWidth: 10 },
	learned: { key: "learned", color: "#3a3632", opacity: 0.6, lineWidth: 11 },
};

export function arrowShapes(arrows: ArrowHint[]): DrawShape[] {
	return arrows.map(({ from, to, brush }) => ({
		orig: from as Key,
		dest: to as Key,
		...(brush ? { brush } : {}),
	}));
}
