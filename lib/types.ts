import type { DrawBrushes, DrawShape } from "@lichess-org/chessground/draw";
import type { Color, Key } from "@lichess-org/chessground/types";

export type PromotionRole = "queen" | "rook" | "bishop" | "knight";
export type PromotionMode = "picker" | "manual";
export type PromotionLetter = "q" | "r" | "b" | "n";

export type SquareMove = {
	from: Key;
	to: Key;
};

export type BoardMove = SquareMove & {
	promotion?: PromotionRole;
};

export type LastMove = readonly [Key, Key] | SquareMove;

export type PremoveOptions = {
	enabled?: boolean;
	castle?: boolean;
	showDests?: boolean;
};

export type ArrowHint = {
	from: string;
	to: string;
	brush?: string;
};

export type BoardConfigOptions = {
	fen: string;
	dests?: ReadonlyMap<string, readonly string[]>;
	orientation?: Color;
	turnColor?: Color;
	check?: boolean;
	lastMove?: LastMove | null;
	viewOnly?: boolean;
	interactive?: boolean;
	playable?: Color[];
	movableColor?: Color;
	autoCastle?: boolean;
	coordinates?: boolean;
	coordinatesOnSquares?: boolean;
	animationDuration?: number;
	premove?: boolean | PremoveOptions;
	shapes?: DrawShape[];
	brushes?: DrawBrushes;
	drawable?: boolean;
	highlightCustom?: Map<Key, string>;
	disableContextMenu?: boolean;
	onAfter?: (from: Key, to: Key) => void;
	onPremove?: (move: SquareMove) => void;
	onPremoveCancel?: () => void;
};

export type ChessBoardProps = Omit<
	BoardConfigOptions,
	"onAfter" | "onPremove" | "onPremoveCancel"
> & {
	loading?: boolean;
	premoveMove?: SquareMove | null;
	resetKey?: string | number;
	promotionLabel?: string;
	promotionLabels?: Partial<Record<PromotionRole, string>>;
	promotionMode?: PromotionMode;
	resyncOnMove?: boolean;
};

export type PromotionPickerProps = {
	color: Color;
	label?: string;
	labels?: Partial<Record<PromotionRole, string>>;
	showShortcuts?: boolean;
};
