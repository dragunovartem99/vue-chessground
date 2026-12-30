import type { Color } from "@lichess-org/chessground/types";

export type FenPiece = {
	role: "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";
	color: Color;
};

const ROLES: Record<string, FenPiece["role"]> = {
	p: "pawn",
	n: "knight",
	b: "bishop",
	r: "rook",
	q: "queen",
	k: "king",
};

const FILES = "abcdefgh";

export function turnFromFen(fen: string): Color {
	return fen.trim().split(/\s+/u)[1] === "b" ? "black" : "white";
}

export function squareFile(square: string): number {
	return FILES.indexOf(square[0] ?? "");
}

export function squareRank(square: string): number {
	const rank = Number(square[1]);

	return Number.isInteger(rank) && rank >= 1 && rank <= 8 ? rank : 0;
}

export function isSquare(square: string): boolean {
	return squareFile(square) !== -1 && squareRank(square) !== 0;
}

export function boardPieces(fen: string): Map<string, FenPiece> {
	const pieces = new Map<string, FenPiece>();
	const placement = fen.trim().split(/\s+/u)[0] ?? "";

	placement.split("/").forEach((row, index) => {
		let file = 0;

		for (const char of row) {
			if (/\d/u.test(char)) {
				file += Number(char);
				continue;
			}

			const role = ROLES[char.toLowerCase()];
			const square = `${FILES[file] ?? ""}${8 - index}`;

			if (role && isSquare(square)) {
				pieces.set(square, {
					role,
					color: char === char.toUpperCase() ? "white" : "black",
				});
			}
			file += 1;
		}
	});

	return pieces;
}
