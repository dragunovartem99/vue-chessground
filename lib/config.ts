import type { Config } from "@lichess-org/chessground/config";
import type { Color, Key } from "@lichess-org/chessground/types";

import { fenInCheck } from "./check";
import { turnFromFen } from "./fen";
import { toChessgroundDests, toLastMove } from "./moves";
import { HINT_BRUSHES } from "./shapes";
import type { BoardConfigOptions, PremoveOptions } from "./types";

function premoveEnabled(premove?: boolean | PremoveOptions): boolean {
	if (typeof premove === "object") return premove.enabled ?? true;

	return Boolean(premove);
}

function resolveMovableColor(options: BoardConfigOptions, turn: Color): Color | undefined {
	const { interactive = true, playable, viewOnly = false } = options;
	if (viewOnly || !interactive) return undefined;
	if (options.movableColor !== undefined) return options.movableColor;
	if (playable) return playable.includes(turn) ? turn : undefined;

	return turn;
}

function buildHighlight(custom?: Map<Key, string>): NonNullable<Config["highlight"]> {
	return { lastMove: true, check: true, ...(custom ? { custom } : {}) };
}

export function buildBoardConfig(options: BoardConfigOptions): Config {
	const turn = options.turnColor ?? turnFromFen(options.fen);
	const movableColor = resolveMovableColor(options, turn);
	const canMove = !options.viewOnly && (options.interactive ?? true);
	const pmove = premoveEnabled(options.premove);
	const { castle = true } = typeof options.premove === "object" ? options.premove : {};

	return {
		fen: options.fen,
		orientation: options.orientation ?? "white",
		turnColor: turn,
		check: options.check ?? fenInCheck(options.fen),
		lastMove: toLastMove(options.lastMove),
		coordinates: options.coordinates ?? true,
		coordinatesOnSquares: options.coordinatesOnSquares ?? false,
		autoCastle: options.autoCastle ?? true,
		viewOnly: options.viewOnly ?? false,
		disableContextMenu: options.disableContextMenu ?? false,
		highlight: buildHighlight(options.highlightCustom),
		animation: { enabled: true, duration: options.animationDuration ?? 150 },
		movable: {
			free: false,
			color: movableColor,
			dests: toChessgroundDests(options.dests),
			showDests: true,
			events: {
				after: (from, to) => options.onAfter?.(from, to),
			},
		},
		premovable: {
			enabled: pmove,
			showDests:
				typeof options.premove === "object" ? (options.premove.showDests ?? true) : true,
			castle,
			events: {
				set: (from, to) => options.onPremove?.({ from, to }),
				unset: () => options.onPremoveCancel?.(),
			},
		},
		draggable: { enabled: canMove && (movableColor !== undefined || pmove) },
		selectable: { enabled: canMove },
		drawable: {
			enabled: options.drawable ?? true,
			visible: true,
			brushes: options.brushes ?? HINT_BRUSHES,
			autoShapes: options.shapes ?? [],
		},
	};
}
