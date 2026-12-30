import type { Key } from "@lichess-org/chessground/types";

import { boardPieces, isSquare, turnFromFen } from "./fen";
import type { LastMove, PromotionLetter, PromotionRole, SquareMove } from "./types";

const CASTLE_UCI: Record<string, string> = {
	e1h1: "e1g1",
	e1a1: "e1c1",
	e8h8: "e8g8",
	e8a8: "e8c8",
};

const LETTERS: Record<PromotionRole, PromotionLetter> = {
	queen: "q",
	rook: "r",
	bishop: "b",
	knight: "n",
};

export function normalizeCastlingMove({ from, to }: SquareMove): SquareMove {
	const uci = CASTLE_UCI[`${from}${to}`];

	return uci ? { from: uci.slice(0, 2) as Key, to: uci.slice(2, 4) as Key } : { from, to };
}

export function isPromotionMove({
	fen,
	from,
	to,
}: {
	fen: string;
	from: string;
	to: string;
}): boolean {
	if (!isSquare(from) || !isSquare(to)) return false;
	const turn = turnFromFen(fen);
	const piece = boardPieces(fen).get(from);
	const lastRank = turn === "white" ? "8" : "1";
	const startRank = turn === "white" ? "7" : "2";

	return Boolean(
		piece &&
		piece.role === "pawn" &&
		piece.color === turn &&
		from[1] === startRank &&
		to.endsWith(lastRank)
	);
}

export function promotionLetter(role: PromotionRole): PromotionLetter {
	return LETTERS[role];
}

export function toChessgroundDests(
	input?: ReadonlyMap<string, readonly string[]>
): Map<Key, Key[]> {
	const dests = new Map<Key, Key[]>();
	if (!input) return dests;

	for (const [from, squares] of input) {
		if (isSquare(from))
			dests.set(from as Key, squares.filter((square) => isSquare(square)) as Key[]);
	}

	return dests;
}

export function toLastMove(lastMove?: LastMove | null): Key[] | undefined {
	if (!lastMove) return undefined;
	if ("from" in lastMove) return [lastMove.from, lastMove.to];

	return [...lastMove];
}
