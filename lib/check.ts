import type { Color } from "@lichess-org/chessground/types";

import { boardPieces, squareFile, squareRank, turnFromFen } from "./fen";

type Coord = { file: number; rank: number };
type Pieces = ReturnType<typeof boardPieces>;

const STEP = [-1, 0, 1];
const KING_DELTAS: Coord[] = STEP.flatMap((file) =>
	STEP.map((rank) => ({ file, rank })).filter((d) => d.file !== 0 || d.rank !== 0)
);
const KNIGHT_DELTAS: Coord[] = [-2, -1, 1, 2].flatMap((file) =>
	[-2, -1, 1, 2]
		.map((rank) => ({ file, rank }))
		.filter((d) => Math.abs(d.file) + Math.abs(d.rank) === 3)
);
const SQUARES = "abcdefgh";
const ROOK_ROLES = ["rook", "queen"];
const BISHOP_ROLES = ["bishop", "queen"];

function squareAt(origin: Coord, delta: Coord, scale = 1): string {
	const file = origin.file + delta.file * scale;
	const rank = origin.rank + delta.rank * scale;

	return file >= 0 && file < 8 && rank >= 1 && rank <= 8 ? `${SQUARES[file]}${rank}` : "";
}

function hasPiece(options: {
	pieces: Pieces;
	square: string;
	color: Color;
	roles: string[];
}): boolean {
	const piece = options.pieces.get(options.square);

	return Boolean(piece && piece.color === options.color && options.roles.includes(piece.role));
}

function rayThreat(options: {
	pieces: Pieces;
	origin: Coord;
	delta: Coord;
	by: Color;
	roles: string[];
}): boolean {
	for (let scale = 1; scale < 8; scale += 1) {
		const square = squareAt(options.origin, options.delta, scale);
		if (!square) return false;
		if (!options.pieces.has(square)) continue;

		return hasPiece({
			pieces: options.pieces,
			square,
			color: options.by,
			roles: options.roles,
		});
	}

	return false;
}

function attacked({ pieces, origin, by }: { pieces: Pieces; origin: Coord; by: Color }): boolean {
	const pawnRank = by === "white" ? -1 : 1;
	const pawns = [-1, 1].map((file) => squareAt(origin, { file, rank: pawnRank }));

	if (pawns.some((square) => hasPiece({ pieces, square, color: by, roles: ["pawn"] })))
		return true;
	if (
		KNIGHT_DELTAS.some((d) =>
			hasPiece({ pieces, square: squareAt(origin, d), color: by, roles: ["knight"] })
		)
	)
		return true;
	if (
		KING_DELTAS.some((d) =>
			hasPiece({ pieces, square: squareAt(origin, d), color: by, roles: ["king"] })
		)
	)
		return true;

	return KING_DELTAS.some((delta) =>
		rayThreat({
			pieces,
			origin,
			delta,
			by,
			roles: delta.file === 0 || delta.rank === 0 ? ROOK_ROLES : BISHOP_ROLES,
		})
	);
}

export function fenInCheck(fen: string): boolean {
	const pieces = boardPieces(fen);
	const color = turnFromFen(fen);
	const king = [...pieces.entries()].find(
		([, piece]) => piece.role === "king" && piece.color === color
	);
	if (!king) return false;

	return attacked({
		pieces,
		origin: { file: squareFile(king[0]), rank: squareRank(king[0]) },
		by: color === "white" ? "black" : "white",
	});
}
